package com.hospital.api.dto.casefile;

import lombok.Builder;
import lombok.Data;

import java.time.Instant;

/**
 * DTO for case file shareable link response.
 */
@Data
@Builder
public class CaseFileLinkDTO {
    private String token;
    private String url;
    private Instant expiresAt;
    private String patientName;
    private String message;
}
