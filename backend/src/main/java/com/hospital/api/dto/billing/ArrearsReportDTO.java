package com.hospital.api.dto.billing;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ArrearsReportDTO {
    private UUID patientId;
    private String patientName;
    private BigDecimal totalOutstanding;
    private int invoiceCount;
    private LocalDate lastInvoiceDate;
    private Instant lastReminderSent;
}
