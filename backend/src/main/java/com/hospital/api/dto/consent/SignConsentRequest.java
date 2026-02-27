package com.hospital.api.dto.consent;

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
public class SignConsentRequest {

    @NotNull
    private UUID consentFormId;

    private UUID appointmentId;

    private UUID treatmentPlanId;

    private String signatureData;

    private String ipAddress;
}
