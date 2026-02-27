package com.hospital.api.dto.discharge;

import lombok.*;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DischargeSummaryDTO {
    private UUID id;
    private UUID patientId;
    private String patientName;
    private String patientMrn;
    private UUID doctorId;
    private String doctorName;
    private UUID appointmentId;

    private String summaryNumber;

    private LocalDate admissionDate;
    private LocalDate dischargeDate;

    private String admissionDiagnosis;
    private String finalDiagnosis;
    private String secondaryDiagnosis;

    private String treatmentGiven;
    private String proceduresPerformed;
    private String investigationSummary;

    private String conditionAtAdmission;
    private String conditionAtDischarge;

    private String dischargeType;

    private String followUpInstructions;
    private LocalDate followUpDate;
    private String medicationsOnDischarge;
    private String dietaryInstructions;
    private String activityRestrictions;
    private String warningSigns;
    private String emergencyInstructions;

    private Boolean isFinalized;
    private Instant finalizedAt;
    private String finalizedByName;

    private Instant createdAt;
    private Instant updatedAt;
}
