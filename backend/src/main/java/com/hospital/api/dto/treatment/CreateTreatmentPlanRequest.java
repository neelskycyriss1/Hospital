package com.hospital.api.dto.treatment;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateTreatmentPlanRequest {
    @NotNull(message = "Patient ID is required")
    private UUID patientId;

    private UUID appointmentId;

    @NotBlank(message = "Plan name is required")
    private String planName;

    @NotBlank(message = "Diagnosis is required")
    private String diagnosis;

    private String treatmentGoals;

    @NotBlank(message = "Treatment approach is required")
    private String treatmentApproach;

    private String proceduresPlanned;
    private String estimatedDuration;

    private LocalDate startDate;
    private LocalDate expectedEndDate;

    private BigDecimal estimatedCost;

    private List<MilestoneRequest> milestones;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MilestoneRequest {
        private String milestoneName;
        private String description;
        private LocalDate targetDate;
        private Integer sequenceOrder;
    }
}
