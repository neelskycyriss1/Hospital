package com.hospital.api.dto.patient;

import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PatientNoteDTO {
    private UUID id;
    private UUID patientId;
    private String patientName;
    private UUID doctorId;
    private String doctorName;
    private UUID appointmentId;
    private String noteType;
    private String title;
    private String content;
    private Boolean isPrivate;
    private Instant createdAt;
    private Instant updatedAt;
}
