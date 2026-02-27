package com.hospital.api.service;

import com.hospital.api.dto.billing.ArrearsReportDTO;
import com.hospital.api.dto.billing.BulkReminderRequest;
import com.hospital.api.dto.billing.ReminderDTO;
import com.hospital.api.entity.Invoice;
import com.hospital.api.entity.Patient;
import com.hospital.api.entity.PaymentReminder;
import com.hospital.api.exception.ResourceNotFoundException;
import com.hospital.api.repository.InvoiceRepository;
import com.hospital.api.repository.PatientRepository;
import com.hospital.api.repository.PaymentReminderRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ArrearsService {

    private final InvoiceRepository invoiceRepository;
    private final PatientRepository patientRepository;
    private final PaymentReminderRepository paymentReminderRepository;

    @Transactional(readOnly = true)
    public List<ArrearsReportDTO> getArrearsReport() {
        List<Invoice> allInvoices = invoiceRepository.findAll();

        Map<UUID, List<Invoice>> grouped = allInvoices.stream()
                .filter(inv -> inv.getOutstandingAmount() != null && inv.getOutstandingAmount().compareTo(BigDecimal.ZERO) > 0)
                .collect(Collectors.groupingBy(inv -> inv.getPatient().getId()));

        List<ArrearsReportDTO> report = new ArrayList<>();
        for (Map.Entry<UUID, List<Invoice>> entry : grouped.entrySet()) {
            UUID patientId = entry.getKey();
            List<Invoice> invoices = entry.getValue();
            Patient patient = invoices.get(0).getPatient();

            BigDecimal totalOutstanding = invoices.stream()
                    .map(Invoice::getOutstandingAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            Invoice lastInvoice = invoices.stream()
                    .max(Comparator.comparing(Invoice::getInvoiceDate))
                    .orElse(invoices.get(0));

            Instant lastReminder = paymentReminderRepository.findLastReminderSentAt(patientId);

            report.add(ArrearsReportDTO.builder()
                    .patientId(patientId)
                    .patientName(patient.getFullName())
                    .totalOutstanding(totalOutstanding)
                    .invoiceCount(invoices.size())
                    .lastInvoiceDate(lastInvoice.getInvoiceDate())
                    .lastReminderSent(lastReminder)
                    .build());
        }

        report.sort(Comparator.comparing(ArrearsReportDTO::getTotalOutstanding).reversed());
        return report;
    }

    @Transactional
    public int sendBulkReminders(BulkReminderRequest request) {
        int count = 0;
        for (UUID patientId : request.getPatientIds()) {
            Patient patient = patientRepository.findById(patientId)
                    .orElseThrow(() -> new ResourceNotFoundException("Patient", "id", patientId));

            PaymentReminder reminder = PaymentReminder.builder()
                    .patient(patient)
                    .reminderType("ARREARS")
                    .message(request.getMessage() != null ? request.getMessage() : "You have outstanding payments. Please clear your dues at the earliest.")
                    .sentVia("SYSTEM")
                    .sentAt(Instant.now())
                    .build();

            paymentReminderRepository.save(reminder);
            count++;
            log.info("Arrears reminder sent to patient {}", patientId);
        }
        return count;
    }

    @Transactional(readOnly = true)
    public List<ReminderDTO> getPatientReminders(UUID patientId) {
        if (!patientRepository.existsById(patientId)) {
            throw new ResourceNotFoundException("Patient", "id", patientId);
        }

        return paymentReminderRepository.findByPatientId(patientId).stream()
                .map(this::mapToDTO)
                .toList();
    }

    private ReminderDTO mapToDTO(PaymentReminder reminder) {
        return ReminderDTO.builder()
                .id(reminder.getId())
                .patientId(reminder.getPatient().getId())
                .patientName(reminder.getPatient().getFullName())
                .invoiceId(reminder.getInvoiceId())
                .reminderType(reminder.getReminderType())
                .message(reminder.getMessage())
                .sentVia(reminder.getSentVia())
                .sentAt(reminder.getSentAt())
                .build();
    }
}
