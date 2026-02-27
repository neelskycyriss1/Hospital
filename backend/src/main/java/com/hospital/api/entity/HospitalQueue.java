package com.hospital.api.entity;

import com.hospital.api.enums.QueueStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "hospital_queue")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class HospitalQueue extends BaseEntity {

    // Appointment is nullable for walk-in patients
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "appointment_id")
    private Appointment appointment;
    
    // Walk-in patient fields
    @Column(name = "is_walk_in")
    @Builder.Default
    private Boolean isWalkIn = false;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "chief_complaint_id")
    private ChiefComplaint chiefComplaint;
    
    @Column(name = "reason_for_visit", length = 500)
    private String reasonForVisit;
    
    @Column(name = "visit_type", length = 20)
    @Builder.Default
    private String visitType = "ONLINE";

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "doctor_id", nullable = false)
    private Doctor doctor;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "department_id", nullable = false)
    private Department department;

    @Column(name = "queue_number", nullable = false)
    private Integer queueNumber;

    @Column(name = "queue_date", nullable = false)
    @Builder.Default
    private LocalDate queueDate = LocalDate.now();

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, columnDefinition = "queue_status")
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    @Builder.Default
    private QueueStatus status = QueueStatus.WAITING;

    @Column(name = "priority")
    @Builder.Default
    private Integer priority = 0;

    @Column(name = "check_in_time")
    @Builder.Default
    private Instant checkInTime = Instant.now();

    @Column(name = "called_at")
    private Instant calledAt;

    @Column(name = "consultation_started_at")
    private Instant consultationStartedAt;

    @Column(name = "consultation_ended_at")
    private Instant consultationEndedAt;

    @Column(name = "estimated_wait_minutes")
    private Integer estimatedWaitMinutes;

    @Column(name = "actual_wait_minutes")
    private Integer actualWaitMinutes;

    @Column(name = "registration_category", length = 20)
    @Builder.Default
    private String registrationCategory = "NORMAL";
}
