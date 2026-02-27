package com.hospital.api.controller;

import com.hospital.api.dto.common.ApiResponse;
import com.hospital.api.dto.pharmacy.CreatePharmacyOrderRequest;
import com.hospital.api.dto.pharmacy.PharmacyOrderDTO;
import com.hospital.api.enums.PharmacyOrderStatus;
import com.hospital.api.security.CurrentUser;
import com.hospital.api.security.UserPrincipal;
import com.hospital.api.service.PharmacyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/pharmacy/orders")
@RequiredArgsConstructor
@Tag(name = "Pharmacy Orders", description = "Pharmacy order management APIs")
public class PharmacyController {

    private final PharmacyService pharmacyService;

    @PostMapping
    @Operation(summary = "Create a new pharmacy order")
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN')")
    public ResponseEntity<ApiResponse<PharmacyOrderDTO>> createOrder(
            @Valid @RequestBody CreatePharmacyOrderRequest request) {
        PharmacyOrderDTO order = pharmacyService.createOrder(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Pharmacy order created successfully", order));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get pharmacy order by ID")
    @PreAuthorize("hasAnyRole('DOCTOR', 'PHARMACY_STAFF', 'ADMIN')")
    public ResponseEntity<ApiResponse<PharmacyOrderDTO>> getOrder(@PathVariable UUID id) {
        PharmacyOrderDTO order = pharmacyService.getOrder(id);
        return ResponseEntity.ok(ApiResponse.success(order));
    }

    @GetMapping("/patient/{patientId}")
    @Operation(summary = "Get pharmacy orders for a patient")
    @PreAuthorize("hasAnyRole('DOCTOR', 'PHARMACY_STAFF', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<PharmacyOrderDTO>>> getPatientOrders(@PathVariable UUID patientId) {
        List<PharmacyOrderDTO> orders = pharmacyService.getPatientOrders(patientId);
        return ResponseEntity.ok(ApiResponse.success(orders));
    }

    @GetMapping("/pending")
    @Operation(summary = "Get pending pharmacy orders")
    @PreAuthorize("hasAnyRole('PHARMACY_STAFF', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<PharmacyOrderDTO>>> getPendingOrders() {
        List<PharmacyOrderDTO> orders = pharmacyService.getPendingOrders();
        return ResponseEntity.ok(ApiResponse.success(orders));
    }

    @PutMapping("/{id}/status")
    @Operation(summary = "Update pharmacy order status")
    @PreAuthorize("hasAnyRole('PHARMACY_STAFF', 'ADMIN')")
    public ResponseEntity<ApiResponse<PharmacyOrderDTO>> updateStatus(
            @PathVariable UUID id,
            @RequestBody Map<String, String> body,
            @CurrentUser UserPrincipal currentUser) {
        PharmacyOrderStatus newStatus = PharmacyOrderStatus.valueOf(body.get("status"));
        PharmacyOrderDTO order = pharmacyService.updateStatus(id, newStatus, currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success("Order status updated", order));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Cancel a pharmacy order")
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN')")
    public ResponseEntity<ApiResponse<PharmacyOrderDTO>> cancelOrder(@PathVariable UUID id) {
        PharmacyOrderDTO order = pharmacyService.cancelOrder(id);
        return ResponseEntity.ok(ApiResponse.success("Order cancelled successfully", order));
    }
}
