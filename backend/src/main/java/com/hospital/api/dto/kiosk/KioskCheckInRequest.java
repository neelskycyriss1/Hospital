package com.hospital.api.dto.kiosk;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class KioskCheckInRequest {

    @NotNull(message = "Department ID is required")
    private UUID departmentId;

    @NotNull(message = "Chief complaint ID is required")
    private UUID chiefComplaintId;

    private UUID preferredDoctorId;
    private String reasonForVisit;
}
