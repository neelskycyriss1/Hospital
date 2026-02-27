package com.hospital.api.dto.prescription;

import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreatePrescriptionRequest {
    @NotNull(message = "Patient ID is required")
    private UUID patientId;

    private UUID appointmentId;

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

    private List<PrescriptionItemRequest> items;
}
