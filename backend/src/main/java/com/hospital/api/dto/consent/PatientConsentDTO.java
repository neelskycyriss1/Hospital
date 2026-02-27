package com.hospital.api.dto.consent;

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
public class PatientConsentDTO {
    private UUID id;
    private UUID patientId;
    private String patientName;
    private UUID consentFormId;
    private String consentFormName;
    private UUID appointmentId;
    private UUID treatmentPlanId;
    private UUID doctorId;
    private String doctorName;
    private String status;
    private Instant signedAt;
    private Instant revokedAt;
    private String revokeReason;
    private String ipAddress;
    private Instant createdAt;
}
