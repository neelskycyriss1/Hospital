package com.hospital.api.dto.exit;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.time.LocalDate;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateExitSummaryRequest {
    @NotNull(message = "Patient ID is required")
    private UUID patientId;

    private UUID appointmentId;

    private LocalDate consultationDate;

    @NotBlank(message = "Diagnosis is required")
    private String diagnosis;

    private String secondaryDiagnosis;

    @NotBlank(message = "Treatment given is required")
    private String treatmentGiven;

    private String prescriptionSummary;
    private String labOrdersSummary;

    private LocalDate followUpDate;
    private String followUpInstructions;
    private String advice;
    private String clinicalNotes;
}
