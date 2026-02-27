package com.hospital.api.dto.admin;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateLabTestTypeRequest {

    @Size(max = 50)
    private String code;

    @NotBlank(message = "Test name is required")
    @Size(max = 200, message = "Name must be less than 200 characters")
    private String name;

    private String description;

    @Size(max = 100)
    private String category;

    @Size(max = 200)
    private String normalRange;

    @Size(max = 50)
    private String unit;

    private BigDecimal price;

    private Integer turnaroundHours;

    private Boolean requiresFasting;
}
