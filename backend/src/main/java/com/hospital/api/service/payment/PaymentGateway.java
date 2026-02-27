package com.hospital.api.service.payment;

import java.math.BigDecimal;
import java.util.Map;

public interface PaymentGateway {
    String getName();
    PaymentInitResponse initiatePayment(BigDecimal amount, String currency, String description, Map<String, String> metadata);
    PaymentVerifyResponse verifyPayment(String gatewayOrderId, String gatewayPaymentId, String signature);
    PaymentRefundResponse refundPayment(String gatewayPaymentId, BigDecimal amount, String reason);
}
