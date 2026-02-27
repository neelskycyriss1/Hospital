package com.hospital.api.dto.queue;

import com.hospital.api.enums.QueueStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import com.hospital.api.dto.treatment.ActiveTreatmentStageSummaryDTO;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QueueEntryDTO {

    private UUID id;
    private UUID appointmentId;
    private UUID patientId;
    private String patientName;
    private String patientMrn;
    private UUID doctorId;
    private String doctorName;
    private UUID departmentId;
    private String departmentName;
    private Integer queueNumber;
    private LocalDate queueDate;
    private QueueStatus status;
    private Integer priority;
    private Instant checkInTime;
    private Instant calledAt;
    private Instant consultationEndedAt;
    private Integer estimatedWaitMinutes;
    private String reasonForVisit;
    private ActiveTreatmentStageSummaryDTO activeTreatmentStageSummary;
    // Walk-in specific fields
    private Boolean isWalkIn;
    private String visitType;
    private UUID chiefComplaintId;
    private String chiefComplaintName;
}
