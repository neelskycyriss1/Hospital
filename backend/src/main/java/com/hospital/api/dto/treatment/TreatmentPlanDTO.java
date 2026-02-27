package com.hospital.api.dto.treatment;

import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TreatmentPlanDTO {
    private UUID id;
    private UUID patientId;
    private String patientName;
    private String patientMrn;
    private UUID doctorId;
    private String doctorName;
    private UUID appointmentId;

    private String planName;
    private String diagnosis;
    private String treatmentGoals;
    private String treatmentApproach;
    private String proceduresPlanned;
    private String estimatedDuration;

    private LocalDate startDate;
    private LocalDate expectedEndDate;
    private LocalDate actualEndDate;

    private String status;
    private String progressNotes;
    private BigDecimal estimatedCost;

    private List<TreatmentPlanMilestoneDTO> milestones;

    private Instant createdAt;
    private Instant updatedAt;
}
