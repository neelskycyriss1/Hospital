package com.hospital.api.dto.pharmacy;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Data
@Builder
public class MedicineDTO {
    private UUID id;
    private String name;
    private String genericName;
    private String category;
    private String manufacturer;
    private BigDecimal unitPrice;
    private Integer stockQuantity;
    private Integer reorderLevel;
    private String unit;
    private String batchNumber;
    private LocalDate expiryDate;
    private Boolean isActive;
}
