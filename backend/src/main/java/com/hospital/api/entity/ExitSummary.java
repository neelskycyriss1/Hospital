package com.hospital.api.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "exit_summaries")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExitSummary extends BaseEntity {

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

    @Column(name = "consultation_date", nullable = false)
    @Builder.Default
    private LocalDate consultationDate = LocalDate.now();

    @Column(name = "diagnosis", nullable = false, columnDefinition = "TEXT")
    private String diagnosis;

    @Column(name = "secondary_diagnosis", columnDefinition = "TEXT")
    private String secondaryDiagnosis;

    @Column(name = "treatment_given", nullable = false, columnDefinition = "TEXT")
    private String treatmentGiven;

    @Column(name = "prescription_summary", columnDefinition = "TEXT")
    private String prescriptionSummary;

    @Column(name = "lab_orders_summary", columnDefinition = "TEXT")
    private String labOrdersSummary;

    @Column(name = "follow_up_date")
    private LocalDate followUpDate;

    @Column(name = "follow_up_instructions", columnDefinition = "TEXT")
    private String followUpInstructions;

    @Column(name = "advice", columnDefinition = "TEXT")
    private String advice;

    @Column(name = "clinical_notes", columnDefinition = "TEXT")
    private String clinicalNotes;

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
