package com.hospital.api.service.payment;

import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.Map;
import java.util.concurrent.ThreadLocalRandom;

@Component
public class OfflinePaymentGateway implements PaymentGateway {

    @Override
    public String getName() {
        return "OFFLINE";
    }

    @Override
    public PaymentInitResponse initiatePayment(BigDecimal amount, String currency, String description, Map<String, String> metadata) {
        String txnId = "TXN-" + System.currentTimeMillis() + "-" + ThreadLocalRandom.current().nextInt(1000, 9999);
        return PaymentInitResponse.builder()
                .success(true)
                .gatewayOrderId(txnId)
                .gatewayPaymentId(txnId)
                .metadata(Map.of("mode", "offline", "currency", currency))
                .build();
    }

    @Override
    public PaymentVerifyResponse verifyPayment(String gatewayOrderId, String gatewayPaymentId, String signature) {
        return PaymentVerifyResponse.builder()
                .verified(true)
                .transactionId(gatewayPaymentId)
                .status("COMPLETED")
                .metadata(Map.of("mode", "offline", "verifiedAt", java.time.Instant.now().toString()))
                .build();
    }

    @Override
    public PaymentRefundResponse refundPayment(String gatewayPaymentId, BigDecimal amount, String reason) {
        String refundId = "RFD-" + System.currentTimeMillis() + "-" + ThreadLocalRandom.current().nextInt(1000, 9999);
        return PaymentRefundResponse.builder()
                .success(true)
                .refundId(refundId)
                .status("REFUNDED")
                .build();
    }
}
