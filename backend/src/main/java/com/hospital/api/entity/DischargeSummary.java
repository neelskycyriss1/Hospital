package com.hospital.api.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "discharge_summaries")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DischargeSummary extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "doctor_id", nullable = false)
    private Doctor doctor;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "appointment_id")
    private Appointment appointment;

    @Column(name = "summary_number", unique = true, length = 50)
    private String summaryNumber;

    @Column(name = "admission_date", nullable = false)
    private LocalDate admissionDate;

    @Column(name = "discharge_date", nullable = false)
    @Builder.Default
    private LocalDate dischargeDate = LocalDate.now();

    @Column(name = "admission_diagnosis", nullable = false, columnDefinition = "TEXT")
    private String admissionDiagnosis;

    @Column(name = "final_diagnosis", nullable = false, columnDefinition = "TEXT")
    private String finalDiagnosis;

    @Column(name = "secondary_diagnosis", columnDefinition = "TEXT")
    private String secondaryDiagnosis;

    @Column(name = "treatment_given", nullable = false, columnDefinition = "TEXT")
    private String treatmentGiven;

    @Column(name = "procedures_performed", columnDefinition = "TEXT")
    private String proceduresPerformed;

    @Column(name = "investigation_summary", columnDefinition = "TEXT")
    private String investigationSummary;

    @Column(name = "condition_at_admission", columnDefinition = "TEXT")
    private String conditionAtAdmission;

    @Column(name = "condition_at_discharge", nullable = false, columnDefinition = "TEXT")
    private String conditionAtDischarge;

    @Column(name = "discharge_type", length = 50)
    @Builder.Default
    private String dischargeType = "REGULAR";

    @Column(name = "follow_up_instructions", columnDefinition = "TEXT")
    private String followUpInstructions;

    @Column(name = "follow_up_date")
    private LocalDate followUpDate;

    @Column(name = "medications_on_discharge", columnDefinition = "TEXT")
    private String medicationsOnDischarge;

    @Column(name = "dietary_instructions", columnDefinition = "TEXT")
    private String dietaryInstructions;

    @Column(name = "activity_restrictions", columnDefinition = "TEXT")
    private String activityRestrictions;

    @Column(name = "warning_signs", columnDefinition = "TEXT")
    private String warningSigns;

    @Column(name = "emergency_instructions", columnDefinition = "TEXT")
    private String emergencyInstructions;

    @Column(name = "is_finalized")
    @Builder.Default
    private Boolean isFinalized = false;

    @Column(name = "finalized_at")
    private Instant finalizedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "finalized_by")
    private Doctor finalizedBy;

    @Column(name = "deleted_at")
    private Instant deletedAt;
}
