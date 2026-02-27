package com.hospital.api.dto.exit;

import lombok.*;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExitSummaryDTO {
    private UUID id;
    private UUID patientId;
    private String patientName;
    private String patientMrn;
    private UUID doctorId;
    private String doctorName;
    private UUID appointmentId;

    private String summaryNumber;
    private LocalDate consultationDate;

    private String diagnosis;
    private String secondaryDiagnosis;
    private String treatmentGiven;
    private String prescriptionSummary;
    private String labOrdersSummary;

    private LocalDate followUpDate;
    private String followUpInstructions;
    private String advice;
    private String clinicalNotes;

    private Boolean isFinalized;
    private Instant finalizedAt;
    private String finalizedByName;

    private Instant createdAt;
    private Instant updatedAt;
}
