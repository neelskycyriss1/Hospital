package com.hospital.api.service.payment;

import org.springframework.stereotype.Component;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class PaymentGatewayFactory {
    private final OfflinePaymentGateway offlineGateway;
    private final RazorpayGateway razorpayGateway;

    public PaymentGateway getGateway(String method) {
        if ("RAZORPAY".equalsIgnoreCase(method) || "ONLINE".equalsIgnoreCase(method)) {
            return razorpayGateway;
        }
        return offlineGateway;
    }
}
