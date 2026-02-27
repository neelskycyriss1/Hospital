package com.hospital.api.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "family_links")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FamilyLink extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "primary_patient_id", nullable = false)
    private Patient primaryPatient;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "linked_patient_id", nullable = false)
    private Patient linkedPatient;

    @Column(name = "relationship", nullable = false, length = 50)
    private String relationship;

    @Column(name = "is_active")
    @Builder.Default
    private Boolean isActive = true;
}
