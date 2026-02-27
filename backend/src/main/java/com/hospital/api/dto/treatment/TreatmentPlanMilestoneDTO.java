package com.hospital.api.dto.treatment;

import lombok.*;

import java.time.LocalDate;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TreatmentPlanMilestoneDTO {
    private UUID id;
    private UUID treatmentPlanId;
    private String milestoneName;
    private String description;
    private LocalDate targetDate;
    private LocalDate completedDate;
    private String status;
    private String notes;
    private Integer sequenceOrder;
}
