package com.hospital.api.dto.prescription;

import lombok.*;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PrescriptionItemDTO {
    private UUID id;
    private UUID prescriptionId;
    private String medicineName;
    private String genericName;
    private String dosage;
    private String frequency;
    private String duration;
    private String route;
    private String instructions;
    private Integer quantity;
}
