package com.hospital.api.dto.walkin;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

/**
 * DTO for walk-in check-in of existing patients.
 * Used when an already registered patient walks in.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WalkInRequest {

    @NotNull(message = "Patient ID is required")
    private UUID patientId;

    @NotNull(message = "Department ID is required")
    private UUID departmentId;

    @NotNull(message = "Chief complaint ID is required")
    private UUID chiefComplaintId;

    private String reasonForVisit;
    
    // Optional: specific doctor preference (if not provided, system assigns based on load)
    private UUID preferredDoctorId;
    
    // Priority level (0 = normal, higher = more urgent)
    @Builder.Default
    private Integer priority = 0;

    private String registrationCategory;
}
