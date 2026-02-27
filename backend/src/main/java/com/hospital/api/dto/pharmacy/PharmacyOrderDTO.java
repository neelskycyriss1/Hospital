package com.hospital.api.dto.pharmacy;

import com.hospital.api.enums.PharmacyOrderStatus;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Data
@Builder
public class PharmacyOrderDTO {
    private UUID id;
    private String orderNumber;
    private UUID patientId;
    private String patientName;
    private UUID doctorId;
    private String doctorName;
    private UUID appointmentId;
    private PharmacyOrderStatus status;
    private String notes;
    private BigDecimal totalAmount;
    private UUID dispensedBy;
    private Instant dispensedAt;
    private Instant createdAt;
    private List<PharmacyOrderItemDTO> items;
}
