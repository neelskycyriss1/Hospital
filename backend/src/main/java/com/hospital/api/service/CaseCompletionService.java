package com.hospital.api.service;

import com.hospital.api.dto.casecompletion.CaseCompletionResponse;
import com.hospital.api.dto.casecompletion.CompleteCaseRequest;
import com.hospital.api.dto.exit.CreateExitSummaryRequest;
import com.hospital.api.dto.exit.ExitSummaryDTO;
import com.hospital.api.dto.payment.CreatePaymentRequest;
import com.hospital.api.dto.payment.PaymentDTO;
import com.hospital.api.entity.*;
import com.hospital.api.enums.AppointmentStatus;
import com.hospital.api.enums.PaymentMethod;
import com.hospital.api.enums.QueueStatus;
import com.hospital.api.exception.BadRequestException;
import com.hospital.api.exception.ResourceNotFoundException;
import com.hospital.api.repository.*;
import com.hospital.api.enums.ReassignmentStatus;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class CaseCompletionService {

    private final AppointmentRepository appointmentRepository;
    private final ExitSummaryRepository exitSummaryRepository;
    private final PaymentService paymentService;
    private final PatientMedicalRecordService patientMedicalRecordService;
    private final QueueService queueService;
    private final LabOrderRepository labOrderRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final NotificationService notificationService;
    private final CaseFileService caseFileService;
    private final CaseReassignmentRepository caseReassignmentRepository;
    private final HospitalQueueRepository queueRepository;

    @Transactional
    public CaseCompletionResponse completeCase(UUID appointmentId, UUID doctorId, CompleteCaseRequest request) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment", "id", appointmentId));

        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "id", doctorId));

        // Verify doctor owns this appointment
        if (!appointment.getDoctor().getId().equals(doctorId)) {
            throw new BadRequestException("Doctor does not have permission to complete this appointment");
        }

        // If this is a source appointment of a reassignment, allow completion only when SENT_BACK (first doctor closing after send-back)
        caseReassignmentRepository.findBySourceAppointmentId(appointmentId).ifPresent(r -> {
            if (r.getStatus() == ReassignmentStatus.REFERRED || r.getStatus() == ReassignmentStatus.WITH_SECOND_DOCTOR) {
                throw new BadRequestException("This case has been referred to Dr. " + r.getToDoctor().getFullName() + ". It cannot be completed until the referral is resolved or the case is sent back.");
            }
        });

        // Verify appointment is in a completable state
        if (appointment.getStatus() != AppointmentStatus.IN_PROGRESS && 
            appointment.getStatus() != AppointmentStatus.CHECKED_IN) {
            throw new BadRequestException("Appointment must be IN_PROGRESS or CHECKED_IN to complete");
        }

        // Get exit summary
        ExitSummary exitSummary = exitSummaryRepository.findById(request.getExitSummaryId())
                .orElseThrow(() -> new ResourceNotFoundException("ExitSummary", "id", request.getExitSummaryId()));

        // Verify exit summary belongs to this appointment
        if (exitSummary.getAppointment() == null || !exitSummary.getAppointment().getId().equals(appointmentId)) {
            throw new BadRequestException("Exit summary does not belong to this appointment");
        }

        // Mark appointment as completed
        appointment.setStatus(AppointmentStatus.COMPLETED);
        appointment.setConsultationEndedAt(Instant.now());
        appointment.setCaseCompletedAt(Instant.now());
        appointment.setExitSummary(exitSummary);
        appointment = appointmentRepository.save(appointment);

        // Update queue status if exists
        if (appointment.getQueueEntry() != null) {
            try {
                queueService.completeConsultation(appointment.getQueueEntry().getId(), "Case completed");
            } catch (Exception e) {
                log.warn("Failed to update queue status: {}", e.getMessage());
            }
        }

        // Generate bill if requested
        PaymentDTO payment = null;
        List<CaseCompletionResponse.BillItem> billItems = new ArrayList<>();
        BigDecimal totalAmount = BigDecimal.ZERO;

        if (request.getGenerateBill() != null && request.getGenerateBill()) {
            // Calculate consultation fee
            BigDecimal consultationFee = appointment.getDoctor().getConsultationFee();
            if (consultationFee != null && consultationFee.compareTo(BigDecimal.ZERO) > 0) {
                billItems.add(CaseCompletionResponse.BillItem.builder()
                        .description("Consultation Fee")
                        .amount(consultationFee)
                        .type("CONSULTATION")
                        .build());
                totalAmount = totalAmount.add(consultationFee);
            }

            // Calculate lab order costs
            List<LabOrder> labOrders = labOrderRepository.findByAppointmentId(appointmentId);
            for (LabOrder labOrder : labOrders) {
                BigDecimal labOrderTotal = labOrder.getItems().stream()
                        .map(item -> item.getPrice() != null ? item.getPrice() : BigDecimal.ZERO)
                        .reduce(BigDecimal.ZERO, BigDecimal::add);
                
                if (labOrderTotal.compareTo(BigDecimal.ZERO) > 0) {
                    billItems.add(CaseCompletionResponse.BillItem.builder()
                            .description("Lab Order: " + labOrder.getOrderNumber())
                            .amount(labOrderTotal)
                            .type("LAB_ORDER")
                            .build());
                    totalAmount = totalAmount.add(labOrderTotal);
                }
            }

            // Create payment record
            if (totalAmount.compareTo(BigDecimal.ZERO) > 0) {
                CreatePaymentRequest paymentRequest = CreatePaymentRequest.builder()
                        .appointmentId(appointmentId)
                        .amount(totalAmount)
                        .paymentMethod(request.getPaymentMethod() != null ? 
                                PaymentMethod.valueOf(request.getPaymentMethod()) : PaymentMethod.CASH)
                        .description("Consultation and lab orders")
                        .build();

                payment = paymentService.createPayment(appointment.getPatient().getId(), paymentRequest);
            }
        }

        log.info("Case completed for appointment {} by doctor {}", appointmentId, doctorId);

        // If this was a referred appointment (second doctor completed), auto-close source case
        caseReassignmentRepository.findByReferredAppointmentId(appointmentId).ifPresent(r -> {
            r.setStatus(ReassignmentStatus.COMPLETED_BY_SECOND);
            caseReassignmentRepository.save(r);
            Appointment sourceAppointment = r.getSourceAppointment();
            HospitalQueue sourceQueue = r.getSourceQueue();
            sourceAppointment.setStatus(AppointmentStatus.COMPLETED);
            sourceAppointment.setConsultationEndedAt(Instant.now());
            sourceAppointment.setCaseCompletedAt(Instant.now());
            appointmentRepository.save(sourceAppointment);
            sourceQueue.setStatus(QueueStatus.COMPLETED);
            sourceQueue.setConsultationEndedAt(Instant.now());
            queueRepository.save(sourceQueue);
            log.info("Referred case completed; source appointment {} auto-closed", sourceAppointment.getId());
        });

        // If this was source appointment and status was SENT_BACK, mark reassignment closed by first
        caseReassignmentRepository.findBySourceAppointmentId(appointmentId).ifPresent(r -> {
            if (r.getStatus() == ReassignmentStatus.SENT_BACK) {
                r.setStatus(ReassignmentStatus.CLOSED_BY_FIRST);
                r.setCompletedByFirstAt(Instant.now());
                caseReassignmentRepository.save(r);
            }
        });

        // Send consultation completion notification via WhatsApp
        try {
            notificationService.sendConsultationCompletionNotification(appointment, exitSummary);
            
            // Generate and send case file link via WhatsApp
            var caseFileLink = caseFileService.generateShareableLink(appointment.getPatient().getId());
            notificationService.sendCaseFileLinkNotification(appointment.getPatient(), caseFileLink.getUrl());
            log.info("Case file link sent to patient {}", appointment.getPatient().getId());
        } catch (Exception e) {
            log.warn("Failed to send WhatsApp notifications for case completion: {}", e.getMessage());
        }

        return CaseCompletionResponse.builder()
                .appointmentId(appointmentId)
                .exitSummaryId(exitSummary.getId())
                .exitSummaryNumber(exitSummary.getSummaryNumber())
                .paymentId(payment != null ? payment.getId() : null)
                .paymentTransactionId(payment != null ? payment.getTransactionId() : null)
                .totalAmount(totalAmount)
                .billItems(billItems)
                .completedAt(appointment.getCaseCompletedAt())
                .build();
    }
}
