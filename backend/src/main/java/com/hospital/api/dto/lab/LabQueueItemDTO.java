package com.hospital.api.dto.lab;

import com.hospital.api.enums.LabOrderStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;  // ADD THIS IMPORT
import java.util.List;
import java.util.UUID;

@Data
@Builder
public class LabQueueItemDTO {
    private UUID labOrderId;
    private UUID patientId;
    private String patientName;
    private String patientMrn;
    private UUID doctorId;
    private String doctorName;
    private String status;
    private LocalDate orderDate;  // FIX: was missing import
    private List<String> tests;
}