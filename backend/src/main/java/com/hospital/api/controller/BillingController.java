package com.hospital.api.controller;

import com.hospital.api.dto.billing.GenerateInvoiceRequest;
import com.hospital.api.dto.billing.InvoiceDTO;
import com.hospital.api.dto.common.ApiResponse;
import com.hospital.api.service.BillingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/billing")
@RequiredArgsConstructor
@Tag(name = "Billing", description = "Billing and invoice management APIs")
public class BillingController {

    private final BillingService billingService;

    @PostMapping("/generate")
    @Operation(summary = "Generate an invoice for a patient")
    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR')")
    public ResponseEntity<ApiResponse<InvoiceDTO>> generateInvoice(
            @Valid @RequestBody GenerateInvoiceRequest request) {
        InvoiceDTO invoice = billingService.generateInvoice(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Invoice generated", invoice));
    }

    @GetMapping("/invoice/{id}")
    @Operation(summary = "Get invoice by ID")
    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR', 'PATIENT')")
    public ResponseEntity<ApiResponse<InvoiceDTO>> getInvoice(@PathVariable UUID id) {
        InvoiceDTO invoice = billingService.getInvoice(id);
        return ResponseEntity.ok(ApiResponse.success(invoice));
    }

    @GetMapping("/patient/{patientId}")
    @Operation(summary = "Get all invoices for a patient")
    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR', 'PATIENT')")
    public ResponseEntity<ApiResponse<List<InvoiceDTO>>> getPatientInvoices(@PathVariable UUID patientId) {
        List<InvoiceDTO> invoices = billingService.getPatientInvoices(patientId);
        return ResponseEntity.ok(ApiResponse.success(invoices));
    }

    @PostMapping("/invoice/{id}/pay")
    @Operation(summary = "Record a payment on an invoice")
    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR')")
    public ResponseEntity<ApiResponse<InvoiceDTO>> recordPayment(
            @PathVariable UUID id,
            @RequestParam BigDecimal amount,
            @RequestParam String paymentMethod) {
        InvoiceDTO invoice = billingService.recordPaymentOnInvoice(id, amount, paymentMethod);
        return ResponseEntity.ok(ApiResponse.success("Payment recorded", invoice));
    }
}
