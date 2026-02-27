package com.hospital.api.controller;

import com.hospital.api.dto.common.ApiResponse;
import com.hospital.api.service.OperationalAnalyticsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/analytics")
@RequiredArgsConstructor
@Tag(name = "Operational Analytics", description = "Dashboard metrics and analytics APIs")
public class OperationalAnalyticsController {

    private final OperationalAnalyticsService analyticsService;

    @GetMapping("/dashboard")
    @Operation(summary = "Get dashboard metrics")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboardMetrics() {
        return ResponseEntity.ok(ApiResponse.success(analyticsService.getDashboardMetrics()));
    }

    @GetMapping("/appointment-health")
    @Operation(summary = "Get appointment health metrics")
    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAppointmentHealth() {
        return ResponseEntity.ok(ApiResponse.success(analyticsService.getAppointmentHealth()));
    }
}
