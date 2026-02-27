package com.hospital.api.dto.patient;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreatePatientNoteRequest {
    @NotNull(message = "Patient ID is required")
    private UUID patientId;

    private UUID appointmentId;

    private String noteType; // CLINICAL, FOLLOW_UP, OBSERVATION, HISTORY

    private String title;

    @NotBlank(message = "Note content is required")
    private String content;

    private Boolean isPrivate;
}
