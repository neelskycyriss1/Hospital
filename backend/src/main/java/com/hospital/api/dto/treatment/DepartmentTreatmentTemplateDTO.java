package com.hospital.api.dto.treatment;

import lombok.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DepartmentTreatmentTemplateDTO {
    private UUID id;
    private UUID departmentId;
    private String departmentName;
    private String templateName;
    private String diagnosisPattern;
    private String treatmentApproach;
    private String treatmentGoals;
    private String proceduresPlanned;
    private String estimatedDuration;
    private List<Map<String, Object>> defaultMilestones;
    private String description;
    private Boolean isActive;
    private UUID createdById;
    private String createdByName;
    private Instant createdAt;
    private Instant updatedAt;
}
