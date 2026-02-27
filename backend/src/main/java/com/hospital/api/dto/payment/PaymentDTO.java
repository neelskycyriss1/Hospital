package com.hospital.api.dto.payment;

import com.hospital.api.enums.PaymentMethod;
import com.hospital.api.enums.PaymentStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PaymentDTO {

    private UUID id;
    private UUID patientId;
    private String patientName;
    private UUID appointmentId;
    private UUID labOrderId;
    private String transactionId;
    private BigDecimal amount;
    private String currency;
    private PaymentMethod paymentMethod;
    private PaymentStatus status;
    private String description;
    private Instant paidAt;
    private Instant createdAt;
}
