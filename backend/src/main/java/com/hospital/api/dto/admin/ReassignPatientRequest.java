package com.hospital.api.dto.admin;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.UUID;

@Data
public class ReassignPatientRequest {

    @NotNull
    private UUID patientId;

    @NotNull
    private UUID fromDoctorId;

    @NotNull
    private UUID toDoctorId;

    // Optional: reason for audit trail
    private String reason;

    // Optional flag: also move upcoming appointments
    private Boolean moveUpcomingAppointments = Boolean.TRUE;
}