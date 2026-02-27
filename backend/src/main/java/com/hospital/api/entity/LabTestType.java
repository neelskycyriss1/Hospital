package com.hospital.api.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "lab_test_types")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LabTestType extends BaseEntity {

    @Column(name = "code", unique = true, length = 50)
    private String code;

    @Column(name = "name", nullable = false, unique = true, length = 200)
    private String name;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "category", length = 100)
    private String category;

    @Column(name = "normal_range", length = 200)
    private String normalRange;

    @Column(name = "unit", length = 50)
    private String unit;

    @Column(name = "price", precision = 10, scale = 2)
    private BigDecimal price;

    @Column(name = "turnaround_hours")
    @Builder.Default
    private Integer turnaroundHours = 24;

    @Column(name = "requires_fasting")
    @Builder.Default
    private Boolean requiresFasting = false;

    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private Boolean isActive = true;
}
