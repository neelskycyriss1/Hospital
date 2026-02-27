package com.hospital.api.controller;

import com.hospital.api.dto.common.ApiResponse;
import com.hospital.api.dto.common.PageResponse;
import com.hospital.api.dto.payment.CreatePaymentRequest;
import com.hospital.api.dto.payment.PaymentDTO;
import com.hospital.api.security.CurrentUser;
import com.hospital.api.security.UserPrincipal;
import com.hospital.api.service.PatientService;
import com.hospital.api.service.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/payments")
@RequiredArgsConstructor
@Tag(name = "Payments", description = "Payment management APIs")
public class PaymentController {

    private final PaymentService paymentService;
    private final PatientService patientService;

    @PostMapping
    @Operation(summary = "Create a new payment")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse<PaymentDTO>> createPayment(
            @CurrentUser UserPrincipal currentUser,
            @Valid @RequestBody CreatePaymentRequest request) {
        UUID patientId = patientService.getPatientByUserId(currentUser.getId()).getId();
        PaymentDTO payment = paymentService.createPayment(patientId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Payment initiated", payment));
    }

    @PostMapping("/{id}/process")
    @Operation(summary = "Process payment (simulate payment gateway)")
    @PreAuthorize("hasAnyRole('PATIENT', 'ADMIN')")
    public ResponseEntity<ApiResponse<PaymentDTO>> processPayment(
            @PathVariable UUID id,
            @RequestParam String transactionId) {
        PaymentDTO payment = paymentService.processPayment(id, transactionId);
        return ResponseEntity.ok(ApiResponse.success("Payment completed", payment));
    }

    @PostMapping("/{id}/refund")
    @Operation(summary = "Refund a payment")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PaymentDTO>> refundPayment(
            @PathVariable UUID id,
            @RequestParam String reason) {
        PaymentDTO payment = paymentService.refundPayment(id, reason);
        return ResponseEntity.ok(ApiResponse.success("Payment refunded", payment));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get payment by ID")
    public ResponseEntity<ApiResponse<PaymentDTO>> getPaymentById(@PathVariable UUID id) {
        PaymentDTO payment = paymentService.getPaymentById(id);
        return ResponseEntity.ok(ApiResponse.success(payment));
    }

    @GetMapping("/my")
    @Operation(summary = "Get current patient's payments")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse<PageResponse<PaymentDTO>>> getMyPayments(
            @CurrentUser UserPrincipal currentUser,
            @PageableDefault(size = 20) Pageable pageable) {
        UUID patientId = patientService.getPatientByUserId(currentUser.getId()).getId();
        PageResponse<PaymentDTO> payments = paymentService.getPatientPayments(patientId, pageable);
        return ResponseEntity.ok(ApiResponse.success(payments));
    }

    @GetMapping("/my/pending")
    @Operation(summary = "Get current patient's pending payments")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse<List<PaymentDTO>>> getMyPendingPayments(@CurrentUser UserPrincipal currentUser) {
        UUID patientId = patientService.getPatientByUserId(currentUser.getId()).getId();
        List<PaymentDTO> payments = paymentService.getPatientPendingPayments(patientId);
        return ResponseEntity.ok(ApiResponse.success(payments));
    }
}
