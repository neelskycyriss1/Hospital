package com.hospital.api.dto.discharge;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.time.LocalDate;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateDischargeSummaryRequest {
    @NotNull(message = "Patient ID is required")
    private UUID patientId;

    private UUID appointmentId;

    @NotNull(message = "Admission date is required")
    private LocalDate admissionDate;

    private LocalDate dischargeDate;

    @NotBlank(message = "Admission diagnosis is required")
    private String admissionDiagnosis;

    @NotBlank(message = "Final diagnosis is required")
    private String finalDiagnosis;

    private String secondaryDiagnosis;

    @NotBlank(message = "Treatment given is required")
    private String treatmentGiven;

    private String proceduresPerformed;
    private String investigationSummary;

    private String conditionAtAdmission;

    @NotBlank(message = "Condition at discharge is required")
    private String conditionAtDischarge;

    private String dischargeType;

    private String followUpInstructions;
    private LocalDate followUpDate;
    private String medicationsOnDischarge;
    private String dietaryInstructions;
    private String activityRestrictions;
    private String warningSigns;
    private String emergencyInstructions;
}
