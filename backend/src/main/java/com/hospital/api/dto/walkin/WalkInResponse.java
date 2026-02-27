package com.hospital.api.dto.walkin;

import com.hospital.api.enums.QueueStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

/**
 * DTO for walk-in check-in response.
 * Returns queue and patient details after successful walk-in registration/check-in.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WalkInResponse {

    // Queue details
    private UUID queueId;
    private Integer queueNumber;
    private QueueStatus status;
    private LocalDate queueDate;
    private Instant checkInTime;
    private Integer estimatedWaitMinutes;
    private Integer patientsAhead;

    // Patient details
    private UUID patientId;
    private String patientName;
    private String patientMrn;

    // Doctor details
    private UUID doctorId;
    private String doctorName;
    private String doctorSpecialization;

    // Department details
    private UUID departmentId;
    private String departmentName;

    // Chief complaint
    private UUID chiefComplaintId;
    private String chiefComplaintName;

    private String reasonForVisit;
    
    // For new registrations
    private Boolean isNewPatient;
    
    private String message;
}
