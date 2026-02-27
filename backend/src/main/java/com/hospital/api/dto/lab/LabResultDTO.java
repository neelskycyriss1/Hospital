package com.hospital.api.dto.lab;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LabResultDTO {

    private UUID id;
    private String resultValue;
    private String resultUnit;
    private String referenceRange;
    private Boolean isAbnormal;
    private String interpretation;
    private String processedBy;
    private String verifiedBy;
    private Instant verifiedAt;
    private String fileUrl;
    private String fileType;
}
