package com.hospital.api.dto.reassignment;

import com.hospital.api.enums.ReassignmentStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CaseReassignmentDTO {

    private UUID id;
    private UUID sourceAppointmentId;
    private UUID sourceQueueId;
    private UUID fromDoctorId;
    private String fromDoctorName;
    private UUID toDoctorId;
    private String toDoctorName;
    private String reasonForReassignment;
    private String sourceStatusAtReassignment;
    private UUID referredAppointmentId;
    private UUID referredQueueId;
    private ReassignmentStatus status;
    private String secondDoctorNotes;
    private Instant sentBackAt;
    private Instant completedByFirstAt;
    private Instant createdAt;

    // For "referred to me" list: patient and source context
    private UUID patientId;
    private String patientName;
    private String patientMrn;
}
