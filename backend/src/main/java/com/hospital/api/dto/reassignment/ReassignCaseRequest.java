package com.hospital.api.dto.reassignment;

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
public class ReassignCaseRequest {

    @NotNull(message = "Source appointment ID is required")
    private UUID appointmentId;

    @NotNull(message = "Target doctor ID is required")
    private UUID toDoctorId;

    @NotNull(message = "Reason for reassignment is required")
    private String reason;
}
