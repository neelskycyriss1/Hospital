package com.hospital.api.service.payment;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PaymentInitResponse {
    private boolean success;
    private String gatewayOrderId;
    private String gatewayPaymentId;
    private String redirectUrl;
    private Map<String, Object> metadata;
}
