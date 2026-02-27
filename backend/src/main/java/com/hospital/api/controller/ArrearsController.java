package com.hospital.api.controller;

import com.hospital.api.dto.billing.ArrearsReportDTO;
import com.hospital.api.dto.billing.BulkReminderRequest;
import com.hospital.api.dto.billing.ReminderDTO;
import com.hospital.api.dto.common.ApiResponse;
import com.hospital.api.service.ArrearsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/billing/arrears")
@RequiredArgsConstructor
@Tag(name = "Arrears", description = "Arrears report and payment reminder APIs")
public class ArrearsController {

    private final ArrearsService arrearsService;

    @GetMapping
    @Operation(summary = "Get arrears report showing patients with outstanding balances")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<ArrearsReportDTO>>> getArrearsReport() {
        List<ArrearsReportDTO> report = arrearsService.getArrearsReport();
        return ResponseEntity.ok(ApiResponse.success(report));
    }

    @PostMapping("/remind")
    @Operation(summary = "Send bulk payment reminders to patients")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Integer>> sendBulkReminders(@Valid @RequestBody BulkReminderRequest request) {
        int count = arrearsService.sendBulkReminders(request);
        return ResponseEntity.ok(ApiResponse.success("Reminders sent to " + count + " patients", count));
    }

    @GetMapping("/patient/{patientId}/reminders")
    @Operation(summary = "Get payment reminders for a specific patient")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<ReminderDTO>>> getPatientReminders(@PathVariable UUID patientId) {
        List<ReminderDTO> reminders = arrearsService.getPatientReminders(patientId);
        return ResponseEntity.ok(ApiResponse.success(reminders));
    }
}
