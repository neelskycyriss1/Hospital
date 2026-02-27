package com.hospital.api.entity;

import com.hospital.api.entity.converter.DefaultMilestonesConverter;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@Entity
@Table(name = "department_treatment_templates")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DepartmentTreatmentTemplate extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "department_id", nullable = false)
    private Department department;

    @Column(name = "template_name", nullable = false, length = 200)
    private String templateName;

    @Column(name = "diagnosis_pattern", length = 500)
    private String diagnosisPattern;

    @Column(name = "treatment_approach", nullable = false, columnDefinition = "TEXT")
    private String treatmentApproach;

    @Column(name = "treatment_goals", columnDefinition = "TEXT")
    private String treatmentGoals;

    @Column(name = "procedures_planned", columnDefinition = "TEXT")
    private String proceduresPlanned;

    @Column(name = "estimated_duration", length = 100)
    private String estimatedDuration;

    @Convert(converter = DefaultMilestonesConverter.class)
    @Column(name = "default_milestones", columnDefinition = "jsonb")
    private List<Map<String, Object>> defaultMilestones;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "is_active")
    @Builder.Default
    private Boolean isActive = true;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by")
    private Doctor createdBy;

    // Pricing fields
    @Column(name = "base_price", precision = 10, scale = 2)
    @Builder.Default
    private java.math.BigDecimal basePrice = java.math.BigDecimal.ZERO;

    @Column(name = "price_per_session", precision = 10, scale = 2)
    @Builder.Default
    private java.math.BigDecimal pricePerSession = java.math.BigDecimal.ZERO;

    @Column(name = "total_sessions")
    @Builder.Default
    private Integer totalSessions = 1;

    @Column(name = "deleted_at")
    private Instant deletedAt;
}
