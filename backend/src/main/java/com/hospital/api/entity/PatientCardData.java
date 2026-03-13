package com.hospital.api.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "patient_card_data")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PatientCardData extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "patient_id", nullable = false, unique = true)
    private Patient patient;

    @Column(name = "content", columnDefinition = "TEXT")
    private String content;
}
