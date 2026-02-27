package com.hospital.api.service;

import com.hospital.api.dto.consent.*;
import com.hospital.api.entity.*;
import com.hospital.api.exception.BadRequestException;
import com.hospital.api.exception.ResourceNotFoundException;
import com.hospital.api.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class ConsentService {

    private final ConsentFormRepository consentFormRepository;
    private final PatientConsentRepository patientConsentRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final AppointmentRepository appointmentRepository;
    private final TreatmentPlanRepository treatmentPlanRepository;

    @Transactional
    public ConsentFormDTO createConsentForm(CreateConsentFormRequest request) {
        ConsentForm form = ConsentForm.builder()
                .name(request.getName())
                .description(request.getDescription())
                .content(request.getContent())
                .formType(request.getFormType())
                .build();
        form = consentFormRepository.save(form);
        log.info("Consent form created: {}", form.getId());
        return mapToConsentFormDTO(form);
    }

    @Transactional(readOnly = true)
    public List<ConsentFormDTO> getActiveConsentForms() {
        return consentFormRepository.findByIsActiveTrue().stream()
                .map(this::mapToConsentFormDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ConsentFormDTO> getConsentFormsByType(String formType) {
        return consentFormRepository.findByFormTypeAndIsActiveTrue(formType).stream()
                .map(this::mapToConsentFormDTO)
                .toList();
    }

    @Transactional
    public PatientConsentDTO signConsent(UUID patientId, SignConsentRequest request, UUID doctorId) {
        if (existsSignedConsent(patientId, request.getConsentFormId())) {
            throw new BadRequestException("Patient has already signed this consent form");
        }

        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "id", patientId));
        ConsentForm consentForm = consentFormRepository.findById(request.getConsentFormId())
                .orElseThrow(() -> new ResourceNotFoundException("ConsentForm", "id", request.getConsentFormId()));
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "id", doctorId));

        PatientConsent consent = PatientConsent.builder()
                .patient(patient)
                .consentForm(consentForm)
                .doctor(doctor)
                .status("SIGNED")
                .signedAt(Instant.now())
                .signatureData(request.getSignatureData())
                .ipAddress(request.getIpAddress())
                .build();

        if (request.getAppointmentId() != null) {
            Appointment appointment = appointmentRepository.findById(request.getAppointmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Appointment", "id", request.getAppointmentId()));
            consent.setAppointment(appointment);
        }

        if (request.getTreatmentPlanId() != null) {
            TreatmentPlan treatmentPlan = treatmentPlanRepository.findById(request.getTreatmentPlanId())
                    .orElseThrow(() -> new ResourceNotFoundException("TreatmentPlan", "id", request.getTreatmentPlanId()));
            consent.setTreatmentPlan(treatmentPlan);
        }

        consent = patientConsentRepository.save(consent);
        log.info("Consent signed: patient={}, form={}", patientId, request.getConsentFormId());
        return mapToPatientConsentDTO(consent);
    }

    @Transactional
    public PatientConsentDTO revokeConsent(UUID consentId, String reason) {
        PatientConsent consent = patientConsentRepository.findById(consentId)
                .orElseThrow(() -> new ResourceNotFoundException("PatientConsent", "id", consentId));
        consent.setStatus("REVOKED");
        consent.setRevokedAt(Instant.now());
        consent.setRevokeReason(reason);
        consent = patientConsentRepository.save(consent);
        log.info("Consent revoked: {}", consentId);
        return mapToPatientConsentDTO(consent);
    }

    @Transactional(readOnly = true)
    public List<PatientConsentDTO> getPatientConsents(UUID patientId) {
        return patientConsentRepository.findByPatientId(patientId).stream()
                .map(this::mapToPatientConsentDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PatientConsentDTO> getAppointmentConsents(UUID appointmentId) {
        return patientConsentRepository.findByAppointmentId(appointmentId).stream()
                .map(this::mapToPatientConsentDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public boolean hasSignedConsent(UUID patientId, UUID consentFormId) {
        return existsSignedConsent(patientId, consentFormId);
    }

    private boolean existsSignedConsent(UUID patientId, UUID consentFormId) {
        return patientConsentRepository.existsByPatientIdAndConsentFormIdAndStatus(patientId, consentFormId, "SIGNED");
    }

    private ConsentFormDTO mapToConsentFormDTO(ConsentForm form) {
        return ConsentFormDTO.builder()
                .id(form.getId())
                .name(form.getName())
                .description(form.getDescription())
                .content(form.getContent())
                .version(form.getVersion())
                .formType(form.getFormType())
                .isActive(form.getIsActive())
                .createdAt(form.getCreatedAt())
                .build();
    }

    private PatientConsentDTO mapToPatientConsentDTO(PatientConsent consent) {
        PatientConsentDTO.PatientConsentDTOBuilder builder = PatientConsentDTO.builder()
                .id(consent.getId())
                .patientId(consent.getPatient().getId())
                .patientName(consent.getPatient().getFirstName() + " " + consent.getPatient().getLastName())
                .consentFormId(consent.getConsentForm().getId())
                .consentFormName(consent.getConsentForm().getName())
                .status(consent.getStatus())
                .signedAt(consent.getSignedAt())
                .revokedAt(consent.getRevokedAt())
                .revokeReason(consent.getRevokeReason())
                .ipAddress(consent.getIpAddress())
                .createdAt(consent.getCreatedAt());

        if (consent.getAppointment() != null) {
            builder.appointmentId(consent.getAppointment().getId());
        }
        if (consent.getTreatmentPlan() != null) {
            builder.treatmentPlanId(consent.getTreatmentPlan().getId());
        }
        if (consent.getDoctor() != null) {
            builder.doctorId(consent.getDoctor().getId())
                    .doctorName(consent.getDoctor().getFirstName() + " " + consent.getDoctor().getLastName());
        }

        return builder.build();
    }
}
