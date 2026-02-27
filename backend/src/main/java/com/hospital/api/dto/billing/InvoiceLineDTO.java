package com.hospital.api.dto.billing;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InvoiceLineDTO {
    private UUID id;
    private String lineType;
    private UUID referenceId;
    private String description;
    private BigDecimal amount;
    private Integer quantity;
    private BigDecimal discountPercent;
    private BigDecimal netAmount;
}
