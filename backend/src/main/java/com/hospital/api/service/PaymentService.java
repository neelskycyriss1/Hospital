package com.hospital.api.service;

import com.hospital.api.dto.common.PageResponse;
import com.hospital.api.dto.payment.CreatePaymentRequest;
import com.hospital.api.dto.payment.PaymentDTO;
import com.hospital.api.entity.Appointment;
import com.hospital.api.entity.LabOrder;
import com.hospital.api.entity.Patient;
import com.hospital.api.entity.Payment;
import com.hospital.api.enums.PaymentStatus;
import com.hospital.api.exception.BadRequestException;
import com.hospital.api.exception.ResourceNotFoundException;
import com.hospital.api.repository.AppointmentRepository;
import com.hospital.api.repository.LabOrderRepository;
import com.hospital.api.repository.PatientRepository;
import com.hospital.api.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final PatientRepository patientRepository;
    private final AppointmentRepository appointmentRepository;
    private final LabOrderRepository labOrderRepository;

    @Transactional
    public PaymentDTO createPayment(UUID patientId, CreatePaymentRequest request) {
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "id", patientId));

        Appointment appointment = null;
        LabOrder labOrder = null;

        if (request.getAppointmentId() != null) {
            appointment = appointmentRepository.findById(request.getAppointmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Appointment", "id", request.getAppointmentId()));
        }

        if (request.getLabOrderId() != null) {
            labOrder = labOrderRepository.findById(request.getLabOrderId())
                    .orElseThrow(() -> new ResourceNotFoundException("LabOrder", "id", request.getLabOrderId()));
        }

        if (appointment == null && labOrder == null) {
            throw new BadRequestException("Payment must be linked to an appointment or lab order");
        }

        Payment payment = Payment.builder()
                .patient(patient)
                .appointment(appointment)
                .labOrder(labOrder)
                .amount(request.getAmount())
                .paymentMethod(request.getPaymentMethod())
                .description(request.getDescription())
                .build();

        payment = paymentRepository.save(payment);
        log.info("Payment {} created for patient {}", payment.getId(), patientId);

        return mapToDTO(payment);
    }

    @Transactional
    public PaymentDTO processPayment(UUID paymentId, String transactionId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment", "id", paymentId));

        if (payment.getStatus() != PaymentStatus.PENDING) {
            throw new BadRequestException("Payment is not in pending status");
        }

        payment.setStatus(PaymentStatus.COMPLETED);
        payment.setTransactionId(transactionId);
        payment.setPaidAt(Instant.now());

        payment = paymentRepository.save(payment);
        log.info("Payment {} completed with transaction {}", paymentId, transactionId);

        return mapToDTO(payment);
    }

    @Transactional
    public PaymentDTO refundPayment(UUID paymentId, String reason) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment", "id", paymentId));

        if (payment.getStatus() != PaymentStatus.COMPLETED) {
            throw new BadRequestException("Can only refund completed payments");
        }

        payment.setStatus(PaymentStatus.REFUNDED);
        payment.setRefundedAt(Instant.now());
        payment.setRefundReason(reason);

        payment = paymentRepository.save(payment);
        log.info("Payment {} refunded. Reason: {}", paymentId, reason);

        return mapToDTO(payment);
    }

    @Transactional(readOnly = true)
    public PaymentDTO getPaymentById(UUID id) {
        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment", "id", id));
        return mapToDTO(payment);
    }

    @Transactional(readOnly = true)
    public PageResponse<PaymentDTO> getPatientPayments(UUID patientId, Pageable pageable) {
        Page<Payment> page = paymentRepository.findByPatientId(patientId, pageable);
        return buildPageResponse(page);
    }

    @Transactional(readOnly = true)
    public List<PaymentDTO> getPatientPendingPayments(UUID patientId) {
        return paymentRepository.findPendingByPatientId(patientId).stream()
                .map(this::mapToDTO)
                .toList();
    }

    private PaymentDTO mapToDTO(Payment payment) {
        return PaymentDTO.builder()
                .id(payment.getId())
                .patientId(payment.getPatient().getId())
                .patientName(payment.getPatient().getFullName())
                .appointmentId(payment.getAppointment() != null ? payment.getAppointment().getId() : null)
                .labOrderId(payment.getLabOrder() != null ? payment.getLabOrder().getId() : null)
                .transactionId(payment.getTransactionId())
                .amount(payment.getAmount())
                .currency(payment.getCurrency())
                .paymentMethod(payment.getPaymentMethod())
                .status(payment.getStatus())
                .description(payment.getDescription())
                .paidAt(payment.getPaidAt())
                .createdAt(payment.getCreatedAt())
                .build();
    }

    private PageResponse<PaymentDTO> buildPageResponse(Page<Payment> page) {
        return PageResponse.<PaymentDTO>builder()
                .content(page.getContent().stream().map(this::mapToDTO).toList())
                .page(page.getNumber())
                .size(page.getSize())
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .first(page.isFirst())
                .last(page.isLast())
                .build();
    }
}
