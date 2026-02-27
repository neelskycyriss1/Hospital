package com.hospital.api.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "consent_forms")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ConsentForm extends BaseEntity {

    @Column(name = "name", nullable = false, length = 200)
    private String name;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "content", nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(name = "version", nullable = false)
    @Builder.Default
    private Integer version = 1;

    @Column(name = "form_type", nullable = false, length = 50)
    @Builder.Default
    private String formType = "TREATMENT";

    @Column(name = "is_active")
    @Builder.Default
    private Boolean isActive = true;
}
