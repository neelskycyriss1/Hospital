package com.hospital.api.dto.audit;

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
public class AccessAuditDTO {

    private UUID id;
    private UUID userId;
    private String userName;
    private UUID patientId;
    private String patientName;
    private String action;
    private String resourceType;
    private UUID resourceId;
    private String ipAddress;
    private String details;
    private Instant createdAt;
}
