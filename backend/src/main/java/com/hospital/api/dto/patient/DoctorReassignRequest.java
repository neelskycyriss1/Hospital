package com.hospital.api.dto.patient;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.UUID;

@Data
public class DoctorReassignRequest {

    @NotNull
    private UUID patientId;

    @NotNull
    private UUID toDoctorId;

    private String reason;

    private Boolean moveUpcomingAppointments = Boolean.TRUE;
}
