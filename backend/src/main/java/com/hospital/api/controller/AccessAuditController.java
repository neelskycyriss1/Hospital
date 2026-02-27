package com.hospital.api.controller;

import com.hospital.api.dto.audit.AccessAuditDTO;
import com.hospital.api.dto.common.ApiResponse;
import com.hospital.api.service.AccessAuditService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/audit")
@RequiredArgsConstructor
@Tag(name = "Access Audit", description = "Access audit log APIs")
public class AccessAuditController {

    private final AccessAuditService accessAuditService;

    @GetMapping("/patient/{patientId}")
    @Operation(summary = "Get access logs for a patient")
    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR')")
    public ResponseEntity<ApiResponse<List<AccessAuditDTO>>> getPatientAccessLog(@PathVariable UUID patientId) {
        List<AccessAuditDTO> logs = accessAuditService.getPatientAccessLog(patientId);
        return ResponseEntity.ok(ApiResponse.success(logs));
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "Get access logs by user")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<AccessAuditDTO>>> getUserAccessLog(@PathVariable UUID userId) {
        List<AccessAuditDTO> logs = accessAuditService.getUserAccessLog(userId);
        return ResponseEntity.ok(ApiResponse.success(logs));
    }

    @GetMapping("/range")
    @Operation(summary = "Get access logs by date range")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<AccessAuditDTO>>> getAccessLogByDateRange(
            @RequestParam String start,
            @RequestParam String end) {
        Instant startInstant = Instant.parse(start);
        Instant endInstant = Instant.parse(end);
        List<AccessAuditDTO> logs = accessAuditService.getAccessLogByDateRange(startInstant, endInstant);
        return ResponseEntity.ok(ApiResponse.success(logs));
    }
}
