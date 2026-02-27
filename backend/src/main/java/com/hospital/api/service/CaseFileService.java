package com.hospital.api.service;

import com.hospital.api.dto.appointment.AppointmentDTO;
import com.hospital.api.dto.casefile.CaseFileDTO;
import com.hospital.api.dto.casefile.CaseFileLinkDTO;
import com.hospital.api.dto.discharge.DischargeSummaryDTO;
import com.hospital.api.dto.exit.ExitSummaryDTO;
import com.hospital.api.dto.lab.LabOrderDTO;
import com.hospital.api.dto.lab.LabOrderItemDTO;
import com.hospital.api.dto.lab.LabResultDTO;
import com.hospital.api.dto.payment.PaymentDTO;
import com.hospital.api.dto.prescription.PrescriptionDTO;
import com.hospital.api.dto.prescription.PrescriptionItemDTO;
import com.hospital.api.dto.treatment.TreatmentPlanDTO;
import com.hospital.api.dto.treatment.TreatmentPlanMilestoneDTO;
import com.hospital.api.entity.*;
import com.hospital.api.exception.BadRequestException;
import com.hospital.api.exception.ResourceNotFoundException;
import com.hospital.api.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class CaseFileService {

    private final PatientRepository patientRepository;
    private final AppointmentRepository appointmentRepository;
    private final ExitSummaryRepository exitSummaryRepository;
    private final PrescriptionRepository prescriptionRepository;
    private final LabOrderRepository labOrderRepository;
    private final TreatmentPlanRepository treatmentPlanRepository;
    private final DischargeSummaryRepository dischargeSummaryRepository;
    private final PaymentRepository paymentRepository;
    private final CaseFileTokenRepository tokenRepository;
    private final AccessAuditService accessAuditService;

    @Value("${app.base-url:http://localhost:3000}")
    private String appBaseUrl;

    private static final int TOKEN_VALIDITY_HOURS = 48;
    private static final String HOSPITAL_NAME = "Hospital Management System";
    private final SecureRandom secureRandom = new SecureRandom();

    @Transactional(readOnly = true)
    public CaseFileDTO generateCaseFile(UUID patientId) {
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "id", patientId));
        return buildCaseFile(patient);
    }

    @Transactional
    public CaseFileDTO generateCaseFile(UUID patientId, UUID userId, String ipAddress, String userAgent) {
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "id", patientId));
        accessAuditService.logAccess(userId, patientId, "VIEW", "CASE_FILE", patientId, ipAddress, userAgent, "Case file viewed");
        return buildCaseFile(patient);
    }

    @Transactional
    public CaseFileDTO getCaseFileByToken(String token) {
        CaseFileToken caseFileToken = tokenRepository.findValidToken(token, Instant.now())
                .orElseThrow(() -> new BadRequestException("Invalid or expired case file link"));
        caseFileToken.incrementAccessCount();
        tokenRepository.save(caseFileToken);
        UUID patientId = caseFileToken.getPatient().getId();
        accessAuditService.logAccess(null, patientId, "VIEW", "CASE_FILE", patientId, null, null, "Case file accessed via shareable link");
        return buildCaseFile(caseFileToken.getPatient());
    }

    @Transactional
    public void revokeToken(UUID tokenId) {
        CaseFileToken caseFileToken = tokenRepository.findById(tokenId)
                .orElseThrow(() -> new ResourceNotFoundException("CaseFileToken", "id", tokenId));
        caseFileToken.setIsRevoked(true);
        tokenRepository.save(caseFileToken);
        log.info("Revoked case file token {}", tokenId);
    }

    @Transactional
    public CaseFileLinkDTO generateShareableLink(UUID patientId) {
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "id", patientId));

        String token = generateSecureToken();
        Instant expiresAt = Instant.now().plus(TOKEN_VALIDITY_HOURS, ChronoUnit.HOURS);

        CaseFileToken caseFileToken = CaseFileToken.builder()
                .patient(patient)
                .token(token)
                .expiresAt(expiresAt)
                .build();
        tokenRepository.save(caseFileToken);

        String url = appBaseUrl + "/case-file/" + token;
        log.info("Generated shareable case file link for patient {}", patientId);

        return CaseFileLinkDTO.builder()
                .token(token)
                .url(url)
                .expiresAt(expiresAt)
                .patientName(patient.getFullName())
                .message("Link valid for " + TOKEN_VALIDITY_HOURS + " hours")
                .build();
    }

    @Transactional
    public void revokePatientTokens(UUID patientId) {
        int revoked = tokenRepository.revokeAllPatientTokens(patientId);
        log.info("Revoked {} case file tokens for patient {}", revoked, patientId);
    }

    @Transactional
    public void cleanupExpiredTokens() {
        int deleted = tokenRepository.deleteExpiredTokens(Instant.now());
        if (deleted > 0) {
            log.info("Cleaned up {} expired case file tokens", deleted);
        }
    }

    private CaseFileDTO buildCaseFile(Patient patient) {
        UUID patientId = patient.getId();

        List<Appointment> appointments = appointmentRepository.findByPatientId(patientId, Pageable.unpaged()).getContent();
        List<ExitSummary> exitSummaries = exitSummaryRepository.findAllByPatientId(patientId);
        List<Prescription> prescriptions = prescriptionRepository.findByPatientId(patientId, Pageable.unpaged()).getContent();
        List<LabOrder> labOrders = labOrderRepository.findByPatientId(patientId, Pageable.unpaged()).getContent();
        List<TreatmentPlan> treatmentPlans = treatmentPlanRepository.findByPatientId(patientId, Pageable.unpaged()).getContent();
        List<DischargeSummary> dischargeSummaries = dischargeSummaryRepository.findAllByPatientId(patientId);
        List<Payment> payments = paymentRepository.findByPatientId(patientId, Pageable.unpaged()).getContent();

        return CaseFileDTO.builder()
                .patientId(patientId.toString())
                .patientName(patient.getFullName())
                .medicalRecordNumber(patient.getMedicalRecordNumber())
                .dateOfBirth(patient.getDateOfBirth())
                .gender(patient.getGender() != null ? patient.getGender().name() : null)
                .bloodGroup(patient.getBloodGroup())
                .phone(patient.getUser().getPhone())
                .email(patient.getUser().getEmail())
                .address(formatAddress(patient))
                .allergies(patient.getAllergies())
                .chronicConditions(patient.getChronicConditions())
                .emergencyContactName(patient.getEmergencyContactName())
                .emergencyContactPhone(patient.getEmergencyContactPhone())
                .generatedAt(Instant.now().toString())
                .validUntil(Instant.now().plus(TOKEN_VALIDITY_HOURS, ChronoUnit.HOURS).toString())
                .hospitalName(HOSPITAL_NAME)
                .appointments(appointments.stream().map(this::mapAppointment).collect(Collectors.toList()))
                .exitSummaries(exitSummaries.stream().map(this::mapExitSummary).collect(Collectors.toList()))
                .prescriptions(prescriptions.stream().map(this::mapPrescription).collect(Collectors.toList()))
                .labOrders(labOrders.stream().map(this::mapLabOrder).collect(Collectors.toList()))
                .treatmentPlans(treatmentPlans.stream().map(this::mapTreatmentPlan).collect(Collectors.toList()))
                .dischargeSummaries(dischargeSummaries.stream().map(this::mapDischargeSummary).collect(Collectors.toList()))
                .payments(payments.stream().map(this::mapPayment).collect(Collectors.toList()))
                .totalAppointments(appointments.size())
                .totalPrescriptions(prescriptions.size())
                .totalLabOrders(labOrders.size())
                .totalTreatmentPlans(treatmentPlans.size())
                .build();
    }

    private String generateSecureToken() {
        byte[] bytes = new byte[32];
        secureRandom.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private String formatAddress(Patient patient) {
        StringBuilder sb = new StringBuilder();
        if (patient.getAddress() != null) sb.append(patient.getAddress());
        if (patient.getCity() != null) {
            if (sb.length() > 0) sb.append(", ");
            sb.append(patient.getCity());
        }
        if (patient.getState() != null) {
            if (sb.length() > 0) sb.append(", ");
            sb.append(patient.getState());
        }
        if (patient.getPostalCode() != null) {
            if (sb.length() > 0) sb.append(" - ");
            sb.append(patient.getPostalCode());
        }
        return sb.length() > 0 ? sb.toString() : null;
    }

    private AppointmentDTO mapAppointment(Appointment a) {
        return AppointmentDTO.builder()
                .id(a.getId())
                .patientId(a.getPatient().getId())
                .patientName(a.getPatient().getFullName())
                .doctorId(a.getDoctor().getId())
                .doctorName(a.getDoctor().getFullName())
                .doctorSpecialization(a.getDoctor().getSpecialization())
                .departmentName(a.getDoctor().getDepartment().getName())
                .appointmentDate(a.getAppointmentDate())
                .startTime(a.getStartTime())
                .status(a.getStatus())
                .reasonForVisit(a.getReasonForVisit())
                .build();
    }

    private ExitSummaryDTO mapExitSummary(ExitSummary es) {
        return ExitSummaryDTO.builder()
                .id(es.getId())
                .patientId(es.getPatient().getId())
                .doctorName(es.getDoctor().getFullName())
                .summaryNumber(es.getSummaryNumber())
                .consultationDate(es.getConsultationDate())
                .diagnosis(es.getDiagnosis())
                .treatmentGiven(es.getTreatmentGiven())
                .prescriptionSummary(es.getPrescriptionSummary())
                .followUpDate(es.getFollowUpDate())
                .advice(es.getAdvice())
                .createdAt(es.getCreatedAt())
                .build();
    }

    private PrescriptionDTO mapPrescription(Prescription p) {
        return PrescriptionDTO.builder()
                .id(p.getId())
                .doctorName(p.getDoctor().getFullName())
                .prescriptionNumber(p.getPrescriptionNumber())
                .prescriptionDate(p.getPrescriptionDate())
                .diagnosis(p.getDiagnosis())
                .advice(p.getAdvice())
                .followUpDate(p.getFollowUpDate())
                .items(p.getItems().stream().map(i -> PrescriptionItemDTO.builder()
                        .medicineName(i.getMedicineName())
                        .dosage(i.getDosage())
                        .frequency(i.getFrequency())
                        .duration(i.getDuration())
                        .instructions(i.getInstructions())
                        .build()).collect(Collectors.toList()))
                .createdAt(p.getCreatedAt())
                .build();
    }

    private LabOrderDTO mapLabOrder(LabOrder lo) {
        return LabOrderDTO.builder()
                .id(lo.getId())
                .orderNumber(lo.getOrderNumber())
                .doctorName(lo.getDoctor().getFullName())
                .status(lo.getStatus())
                .orderedAt(lo.getOrderedAt())
                .items(lo.getItems().stream().map(i -> {
                    LabOrderItemDTO.LabOrderItemDTOBuilder b = LabOrderItemDTO.builder()
                            .id(i.getId())
                            .testName(i.getLabTestType().getName())
                            .category(i.getLabTestType().getCategory())
                            .status(i.getStatus());
                    if (i.getResult() != null) {
                        b.result(LabResultDTO.builder()
                                .resultValue(i.getResult().getResultValue())
                                .resultUnit(i.getResult().getResultUnit())
                                .referenceRange(i.getResult().getReferenceRange())
                                .isAbnormal(i.getResult().getIsAbnormal())
                                .interpretation(i.getResult().getInterpretation())
                                .build());
                    }
                    return b.build();
                }).collect(Collectors.toList()))
                .build();
    }

    private TreatmentPlanDTO mapTreatmentPlan(TreatmentPlan tp) {
        return TreatmentPlanDTO.builder()
                .id(tp.getId())
                .doctorName(tp.getDoctor().getFullName())
                .planName(tp.getPlanName())
                .diagnosis(tp.getDiagnosis())
                .treatmentGoals(tp.getTreatmentGoals())
                .treatmentApproach(tp.getTreatmentApproach())
                .startDate(tp.getStartDate())
                .status(tp.getStatus())
                .milestones(tp.getMilestones().stream().map(m -> TreatmentPlanMilestoneDTO.builder()
                        .milestoneName(m.getMilestoneName())
                        .description(m.getDescription())
                        .targetDate(m.getTargetDate())
                        .completedDate(m.getCompletedDate())
                        .status(m.getStatus())
                        .sequenceOrder(m.getSequenceOrder())
                        .build()).collect(Collectors.toList()))
                .createdAt(tp.getCreatedAt())
                .build();
    }

    private DischargeSummaryDTO mapDischargeSummary(DischargeSummary ds) {
        return DischargeSummaryDTO.builder()
                .id(ds.getId())
                .doctorName(ds.getDoctor().getFullName())
                .summaryNumber(ds.getSummaryNumber())
                .admissionDate(ds.getAdmissionDate())
                .dischargeDate(ds.getDischargeDate())
                .finalDiagnosis(ds.getFinalDiagnosis())
                .treatmentGiven(ds.getTreatmentGiven())
                .conditionAtDischarge(ds.getConditionAtDischarge())
                .followUpDate(ds.getFollowUpDate())
                .createdAt(ds.getCreatedAt())
                .build();
    }

    private PaymentDTO mapPayment(Payment p) {
        return PaymentDTO.builder()
                .id(p.getId())
                .transactionId(p.getTransactionId())
                .amount(p.getAmount())
                .currency(p.getCurrency())
                .paymentMethod(p.getPaymentMethod())
                .status(p.getStatus())
                .description(p.getDescription())
                .paidAt(p.getPaidAt())
                .createdAt(p.getCreatedAt())
                .build();
    }
}
