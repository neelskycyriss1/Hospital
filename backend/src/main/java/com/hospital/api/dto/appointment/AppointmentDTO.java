package com.hospital.api.dto.appointment;

import com.hospital.api.enums.AppointmentStatus;
import com.hospital.api.enums.QueueStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import com.hospital.api.dto.treatment.ActiveTreatmentStageSummaryDTO;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AppointmentDTO {

    private UUID id;
    private UUID patientId;
    private String patientName;
    private String patientMrn;
    private UUID doctorId;
    private String doctorName;
    private String doctorSpecialization;
    private String departmentName;
    private LocalDate appointmentDate;
    private LocalTime startTime;
    private LocalTime endTime;
    private AppointmentStatus status;
    private String reasonForVisit;
    private String notes;
    private Integer queueNumber;
    /** When present, reflects the linked queue entry status (e.g. SENT_TO_LAB for "waiting for lab"). */
    private QueueStatus queueStatus;
    private Instant checkedInAt;
    private Instant consultationStartedAt;
    private Instant consultationEndedAt;
    @Builder.Default
    private Boolean isWalkIn = false;
    private ActiveTreatmentStageSummaryDTO activeTreatmentStageSummary;
}
