package com.hospital.api.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "lab_technicians")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LabTechnician extends BaseEntity {

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "first_name", nullable = false, length = 100)
    private String firstName;

    @Column(name = "last_name", nullable = false, length = 100)
    private String lastName;

    @Column(name = "employee_id", nullable = false, unique = true, length = 50)
    private String employeeId;

    @Column(name = "qualification", length = 500)
    private String qualification;

    @Column(name = "specialization", length = 200)
    private String specialization;

    @Column(name = "is_available")
    @Builder.Default
    private Boolean isAvailable = true;

    @Column(name = "deleted_at")
    private Instant deletedAt;

    @OneToMany(mappedBy = "sampleCollectedBy", cascade = CascadeType.ALL)
    @Builder.Default
    private List<LabOrder> collectedSamples = new ArrayList<>();

    @OneToMany(mappedBy = "labTechnician", cascade = CascadeType.ALL)
    @Builder.Default
    private List<LabResult> processedResults = new ArrayList<>();

    public String getFullName() {
        return firstName + " " + lastName;
    }

    public boolean isDeleted() {
        return deletedAt != null;
    }
}
