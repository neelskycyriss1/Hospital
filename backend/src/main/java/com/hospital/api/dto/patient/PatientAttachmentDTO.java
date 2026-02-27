package com.hospital.api.dto.patient;

import lombok.*;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PatientAttachmentDTO {
    private UUID id;
    private UUID patientId;
    private String patientName;
    private UUID uploadedByDoctorId;
    private String uploadedByDoctorName;
    private UUID uploadedByLabTechId;
    private String uploadedByLabTechName;
    private UUID appointmentId;
    private UUID labOrderId;

    private String fileName;
    private String originalFileName;
    private String fileType;
    private Long fileSize;
    private String filePath;

    private String attachmentType;
    private String category;
    private String title;
    private String description;
    private LocalDate reportDate;

    private Boolean isVerified;
    private UUID verifiedById;
    private String verifiedByName;
    private Instant verifiedAt;

    private Instant createdAt;
    private Instant updatedAt;
}
