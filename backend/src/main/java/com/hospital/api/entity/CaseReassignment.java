package com.hospital.api.entity;

import com.hospital.api.enums.ReassignmentStatus;
import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

@Entity
@Table(name = "case_reassignment")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CaseReassignment extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "source_appointment_id", nullable = false, unique = true)
    private Appointment sourceAppointment;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "source_queue_id", nullable = false)
    private HospitalQueue sourceQueue;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "from_doctor_id", nullable = false)
    private Doctor fromDoctor;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "to_doctor_id", nullable = false)
    private Doctor toDoctor;

    @Column(name = "reason_for_reassignment", nullable = false, columnDefinition = "TEXT")
    private String reasonForReassignment;

    @Column(name = "source_status_at_reassignment", nullable = false, length = 50)
    private String sourceStatusAtReassignment;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "referred_appointment_id", nullable = false, unique = true)
    private Appointment referredAppointment;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "referred_queue_id", nullable = false)
    private HospitalQueue referredQueue;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 50)
    @Builder.Default
    private ReassignmentStatus status = ReassignmentStatus.REFERRED;

    @Column(name = "second_doctor_notes", columnDefinition = "TEXT")
    private String secondDoctorNotes;

    @Column(name = "sent_back_at")
    private Instant sentBackAt;

    @Column(name = "completed_by_first_at")
    private Instant completedByFirstAt;
}
