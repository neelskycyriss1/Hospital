package com.hospital.api.dto.billing;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InvoiceDTO {
    private UUID id;
    private UUID patientId;
    private String patientName;
    private UUID appointmentId;
    private String invoiceNumber;
    private LocalDate invoiceDate;
    private BigDecimal totalAmount;
    private BigDecimal paidAmount;
    private BigDecimal outstandingAmount;
    private BigDecimal discountAmount;
    private BigDecimal taxAmount;
    private String status;
    private String notes;
    private Instant generatedAt;
    private Instant createdAt;
    private List<InvoiceLineDTO> lines;
}
