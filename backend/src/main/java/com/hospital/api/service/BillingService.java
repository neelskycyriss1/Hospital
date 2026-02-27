package com.hospital.api.service;

import com.hospital.api.dto.billing.GenerateInvoiceRequest;
import com.hospital.api.dto.billing.InvoiceDTO;
import com.hospital.api.dto.billing.InvoiceLineDTO;
import com.hospital.api.entity.*;
import com.hospital.api.enums.PaymentStatus;
import com.hospital.api.exception.BadRequestException;
import com.hospital.api.exception.ResourceNotFoundException;
import com.hospital.api.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class BillingService {

    private final InvoiceRepository invoiceRepository;
    private final InvoiceLineRepository invoiceLineRepository;
    private final PatientRepository patientRepository;
    private final AppointmentRepository appointmentRepository;
    private final PaymentRepository paymentRepository;
    private final LabOrderRepository labOrderRepository;
    private final TreatmentPlanRepository treatmentPlanRepository;
    private final HospitalSettingsService hospitalSettingsService;

    @Transactional
    public InvoiceDTO generateInvoice(GenerateInvoiceRequest request) {
        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "id", request.getPatientId()));

        Appointment appointment = null;
        if (request.getAppointmentId() != null) {
            appointment = appointmentRepository.findById(request.getAppointmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Appointment", "id", request.getAppointmentId()));
        }

        String invoiceNumber = generateInvoiceNumber();

        Invoice invoice = Invoice.builder()
                .patient(patient)
                .appointment(appointment)
                .invoiceNumber(invoiceNumber)
                .invoiceDate(LocalDate.now())
                .generatedAt(Instant.now())
                .build();

        List<InvoiceLine> lines = new ArrayList<>();

        if (appointment != null) {
            lines.addAll(buildLinesForAppointment(invoice, appointment));
        } else {
            lines.addAll(buildLinesForPatient(invoice, patient, request.getDateFrom(), request.getDateTo()));
        }

        BigDecimal totalAmount = lines.stream()
                .map(InvoiceLine::getNetAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal taxAmount = BigDecimal.ZERO;
        String gstApplicable = hospitalSettingsService.getSettingValue("gst_applicable", "false");
        if (Boolean.parseBoolean(gstApplicable)) {
            String gstRate = hospitalSettingsService.getSettingValue("gst_rate", "18");
            BigDecimal gstPercent = new BigDecimal(gstRate);
            taxAmount = totalAmount.multiply(gstPercent).divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
        }

        BigDecimal grandTotal = totalAmount.add(taxAmount);

        BigDecimal alreadyPaid = computeAlreadyPaid(patient.getId(), appointment);

        BigDecimal outstanding = grandTotal.subtract(alreadyPaid).max(BigDecimal.ZERO);

        invoice.setTotalAmount(grandTotal);
        invoice.setTaxAmount(taxAmount);
        invoice.setPaidAmount(alreadyPaid);
        invoice.setOutstandingAmount(outstanding);
        invoice.setStatus(outstanding.compareTo(BigDecimal.ZERO) <= 0 ? "PAID" : "PENDING");

        invoice = invoiceRepository.save(invoice);

        for (InvoiceLine line : lines) {
            line.setInvoice(invoice);
        }
        invoiceLineRepository.saveAll(lines);
        invoice.setLines(lines);

        log.info("Generated invoice {} for patient {}", invoiceNumber, patient.getId());
        return mapToDTO(invoice);
    }

    @Transactional(readOnly = true)
    public InvoiceDTO getInvoice(UUID invoiceId) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new ResourceNotFoundException("Invoice", "id", invoiceId));
        return mapToDTO(invoice);
    }

    @Transactional(readOnly = true)
    public List<InvoiceDTO> getPatientInvoices(UUID patientId) {
        patientRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "id", patientId));
        return invoiceRepository.findByPatientId(patientId).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public InvoiceDTO recordPaymentOnInvoice(UUID invoiceId, BigDecimal amount, String paymentMethod) {
        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Payment amount must be positive");
        }

        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new ResourceNotFoundException("Invoice", "id", invoiceId));

        if ("PAID".equals(invoice.getStatus()) || "CANCELLED".equals(invoice.getStatus())) {
            throw new BadRequestException("Cannot record payment on a " + invoice.getStatus() + " invoice");
        }

        BigDecimal newPaid = invoice.getPaidAmount().add(amount);
        BigDecimal newOutstanding = invoice.getTotalAmount().subtract(newPaid).max(BigDecimal.ZERO);

        invoice.setPaidAmount(newPaid);
        invoice.setOutstandingAmount(newOutstanding);

        if (newOutstanding.compareTo(BigDecimal.ZERO) <= 0) {
            invoice.setStatus("PAID");
        } else {
            invoice.setStatus("PARTIALLY_PAID");
        }

        invoice = invoiceRepository.save(invoice);
        log.info("Recorded payment of {} on invoice {} via {}", amount, invoice.getInvoiceNumber(), paymentMethod);
        return mapToDTO(invoice);
    }

    private String generateInvoiceNumber() {
        String datePrefix = "INV-" + LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd")) + "-";
        long count = invoiceRepository.countByInvoiceNumberPrefix(datePrefix);
        return datePrefix + String.format("%04d", count + 1);
    }

    private List<InvoiceLine> buildLinesForAppointment(Invoice invoice, Appointment appointment) {
        List<InvoiceLine> lines = new ArrayList<>();

        List<Payment> payments = paymentRepository.findByAppointmentId(appointment.getId());
        for (Payment payment : payments) {
            if (payment.getStatus() == PaymentStatus.COMPLETED || payment.getStatus() == PaymentStatus.PENDING) {
                String desc = payment.getDescription() != null ? payment.getDescription() : "Consultation fee";
                String type = payment.getPaymentType() != null ? payment.getPaymentType() : "CONSULTATION";
                lines.add(InvoiceLine.builder()
                        .invoice(invoice)
                        .lineType(type)
                        .referenceId(payment.getId())
                        .description(desc)
                        .amount(payment.getAmount())
                        .quantity(1)
                        .discountPercent(BigDecimal.ZERO)
                        .netAmount(payment.getAmount())
                        .build());
            }
        }

        List<LabOrder> labOrders = labOrderRepository.findByAppointmentId(appointment.getId());
        for (LabOrder labOrder : labOrders) {
            BigDecimal labTotal = labOrder.getItems().stream()
                    .map(LabOrderItem::getPrice)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            if (labTotal.compareTo(BigDecimal.ZERO) > 0) {
                lines.add(InvoiceLine.builder()
                        .invoice(invoice)
                        .lineType("LAB")
                        .referenceId(labOrder.getId())
                        .description("Lab Order: " + labOrder.getOrderNumber())
                        .amount(labTotal)
                        .quantity(1)
                        .discountPercent(BigDecimal.ZERO)
                        .netAmount(labTotal)
                        .build());
            }
        }

        return lines;
    }

    private List<InvoiceLine> buildLinesForPatient(Invoice invoice, Patient patient, LocalDate dateFrom, LocalDate dateTo) {
        List<InvoiceLine> lines = new ArrayList<>();

        List<Payment> payments = paymentRepository.findPendingByPatientId(patient.getId());
        for (Payment payment : payments) {
            String desc = payment.getDescription() != null ? payment.getDescription() : "Payment";
            String type = payment.getPaymentType() != null ? payment.getPaymentType() : "REGISTRATION";
            lines.add(InvoiceLine.builder()
                    .invoice(invoice)
                    .lineType(type)
                    .referenceId(payment.getId())
                    .description(desc)
                    .amount(payment.getAmount())
                    .quantity(1)
                    .discountPercent(BigDecimal.ZERO)
                    .netAmount(payment.getAmount())
                    .build());
        }

        List<TreatmentPlan> treatmentPlans = treatmentPlanRepository.findActiveByPatientId(patient.getId());
        for (TreatmentPlan plan : treatmentPlans) {
            if (plan.getEstimatedCost() != null && plan.getEstimatedCost().compareTo(BigDecimal.ZERO) > 0) {
                lines.add(InvoiceLine.builder()
                        .invoice(invoice)
                        .lineType("TREATMENT_PLAN")
                        .referenceId(plan.getId())
                        .description("Treatment Plan: " + plan.getPlanName())
                        .amount(plan.getEstimatedCost())
                        .quantity(1)
                        .discountPercent(BigDecimal.ZERO)
                        .netAmount(plan.getEstimatedCost())
                        .build());
            }
        }

        return lines;
    }

    private BigDecimal computeAlreadyPaid(UUID patientId, Appointment appointment) {
        List<Payment> completedPayments;
        if (appointment != null) {
            completedPayments = paymentRepository.findByAppointmentId(appointment.getId()).stream()
                    .filter(p -> p.getStatus() == PaymentStatus.COMPLETED)
                    .toList();
        } else {
            completedPayments = paymentRepository.findByPatientId(patientId, org.springframework.data.domain.Pageable.unpaged())
                    .getContent().stream()
                    .filter(p -> p.getStatus() == PaymentStatus.COMPLETED)
                    .toList();
        }
        return completedPayments.stream()
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private InvoiceDTO mapToDTO(Invoice invoice) {
        List<InvoiceLineDTO> lineDTOs = invoice.getLines() != null
                ? invoice.getLines().stream().map(this::mapLineToDTO).collect(Collectors.toList())
                : List.of();

        return InvoiceDTO.builder()
                .id(invoice.getId())
                .patientId(invoice.getPatient().getId())
                .patientName(invoice.getPatient().getFullName())
                .appointmentId(invoice.getAppointment() != null ? invoice.getAppointment().getId() : null)
                .invoiceNumber(invoice.getInvoiceNumber())
                .invoiceDate(invoice.getInvoiceDate())
                .totalAmount(invoice.getTotalAmount())
                .paidAmount(invoice.getPaidAmount())
                .outstandingAmount(invoice.getOutstandingAmount())
                .discountAmount(invoice.getDiscountAmount())
                .taxAmount(invoice.getTaxAmount())
                .status(invoice.getStatus())
                .notes(invoice.getNotes())
                .generatedAt(invoice.getGeneratedAt())
                .createdAt(invoice.getCreatedAt())
                .lines(lineDTOs)
                .build();
    }

    private InvoiceLineDTO mapLineToDTO(InvoiceLine line) {
        return InvoiceLineDTO.builder()
                .id(line.getId())
                .lineType(line.getLineType())
                .referenceId(line.getReferenceId())
                .description(line.getDescription())
                .amount(line.getAmount())
                .quantity(line.getQuantity())
                .discountPercent(line.getDiscountPercent())
                .netAmount(line.getNetAmount())
                .build();
    }
}
