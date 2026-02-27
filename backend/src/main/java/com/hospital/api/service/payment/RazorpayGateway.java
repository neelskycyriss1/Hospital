package com.hospital.api.service.payment;

import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.Map;

@Component
public class RazorpayGateway implements PaymentGateway {

    @Override
    public String getName() {
        return "RAZORPAY";
    }

    @Override
    public PaymentInitResponse initiatePayment(BigDecimal amount, String currency, String description, Map<String, String> metadata) {
        // Razorpay SDK: RazorpayClient.orders.create(orderRequest)
        throw new UnsupportedOperationException("Razorpay integration requires API key configuration. See application.yml");
    }

    @Override
    public PaymentVerifyResponse verifyPayment(String gatewayOrderId, String gatewayPaymentId, String signature) {
        // Razorpay SDK: Utils.verifyPaymentSignature(attributes)
        throw new UnsupportedOperationException("Razorpay integration requires API key configuration. See application.yml");
    }

    @Override
    public PaymentRefundResponse refundPayment(String gatewayPaymentId, BigDecimal amount, String reason) {
        // Razorpay SDK: RazorpayClient.payments.refund(paymentId, refundRequest)
        throw new UnsupportedOperationException("Razorpay integration requires API key configuration. See application.yml");
    }
}
