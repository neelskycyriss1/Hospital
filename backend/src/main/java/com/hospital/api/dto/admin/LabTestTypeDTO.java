package com.hospital.api.dto.admin;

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
public class LabTestTypeDTO {

    private UUID id;
    private String code;
    private String name;
    private String description;
    private String category;
    private String normalRange;
    private String unit;
    private BigDecimal price;
    private Integer turnaroundHours;
    private Boolean requiresFasting;
    private Boolean isActive;
}
