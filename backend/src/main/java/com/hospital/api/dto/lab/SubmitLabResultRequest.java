package com.hospital.api.dto.lab;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SubmitLabResultRequest {

    @NotNull(message = "Lab order item ID is required")
    private UUID labOrderItemId;

    private String resultValue;
    private String resultUnit;
    private String referenceRange;
    private Boolean isAbnormal;
    private String interpretation;
    private String fileUrl;
    private String fileType;
}
