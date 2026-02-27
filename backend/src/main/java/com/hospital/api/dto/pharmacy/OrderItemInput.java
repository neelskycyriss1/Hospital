package com.hospital.api.dto.pharmacy;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.UUID;

@Data
public class OrderItemInput {
    @NotNull
    private UUID medicineId;
    private String dosage;
    private String frequency;
    private String duration;
    @NotNull
    @Min(1)
    private Integer quantity;
}
