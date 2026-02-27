package com.hospital.api.dto.admin;

import lombok.*;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TreatmentTemplateDTO {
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
    
    // Pricing
    private BigDecimal basePrice;
    private BigDecimal pricePerSession;
    private Integer totalSessions;
}
