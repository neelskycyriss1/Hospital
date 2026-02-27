package com.hospital.api.dto.admin;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateTreatmentTemplateRequest {
    @NotNull(message = "Department ID is required")
    private UUID departmentId;
    
    @NotBlank(message = "Template name is required")
    private String templateName;
    
    private String diagnosisPattern;
    
    @NotBlank(message = "Treatment approach is required")
    private String treatmentApproach;
    
    private String treatmentGoals;
    private String proceduresPlanned;
    private String estimatedDuration;
    private List<Map<String, Object>> defaultMilestones;
    private String description;
    
    // Pricing
    private BigDecimal basePrice;
    private BigDecimal pricePerSession;
    private Integer totalSessions;
}
