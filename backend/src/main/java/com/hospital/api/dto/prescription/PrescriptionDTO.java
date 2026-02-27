package com.hospital.api.dto.prescription;

import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PrescriptionDTO {
    private UUID id;
    private UUID patientId;
    private String patientName;
    private String patientMrn;
    private UUID doctorId;
    private String doctorName;
    private String doctorSpecialization;
    private UUID appointmentId;

    private String prescriptionNumber;
    private LocalDate prescriptionDate;

    private String diagnosis;
    private String chiefComplaint;

    // Vitals
    private String bloodPressure;
    private Integer pulseRate;
    private BigDecimal temperature;
    private BigDecimal weight;
    private BigDecimal height;
    private Integer spo2;

    private String clinicalNotes;
    private String advice;
    private LocalDate followUpDate;
    private String followUpInstructions;
    private String status;

    private List<PrescriptionItemDTO> items;

    private Instant createdAt;
    private Instant updatedAt;
}
