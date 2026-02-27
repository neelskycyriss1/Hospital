package com.hospital.api.dto.lab;

import com.hospital.api.enums.LabOrderStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LabOrderDTO {

    private UUID id;
    private String orderNumber;
    private UUID patientId;
    private String patientName;
    private String patientMrn;
    private UUID doctorId;
    private String doctorName;
    private UUID appointmentId;
    private LabOrderStatus status;
    private Integer priority;
    private String clinicalNotes;
    private Instant orderedAt;
    private Instant sampleCollectedAt;
    private String sampleCollectedBy;
    private Instant completedAt;
    private String reportUrl;
    private String reportNotes;
    private Instant reportReadyAt;
    private Boolean reviewedByDoctor;
    private Instant reviewedAt;
    private BigDecimal totalAmount;
    private List<LabOrderItemDTO> items;
}
