package com.hospital.api.dto.pharmacy;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.util.UUID;

@Data
@Builder
public class PharmacyOrderItemDTO {
    private UUID id;
    private UUID medicineId;
    private String medicineName;
    private String dosage;
    private String frequency;
    private String duration;
    private Integer quantity;
    private BigDecimal unitPrice;
    private BigDecimal totalPrice;
}
