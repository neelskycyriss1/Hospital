package com.hospital.api.dto.lab;

import com.hospital.api.enums.LabOrderStatus;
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
public class LabOrderItemDTO {

    private UUID id;
    private UUID labTestTypeId;
    private String testName;
    private String testCode;
    private String category;
    private LabOrderStatus status;
    private BigDecimal price;
    private LabResultDTO result;
}
