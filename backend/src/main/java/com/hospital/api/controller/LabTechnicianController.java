package com.hospital.api.controller;

import com.hospital.api.dto.common.ApiResponse;
import com.hospital.api.dto.lab.LabOrderDTO;
import com.hospital.api.dto.lab.LabResultDTO;
import com.hospital.api.dto.lab.LabQueueItemDTO;  // ADD THIS
import com.hospital.api.dto.lab.SubmitLabResultRequest;
import com.hospital.api.entity.LabTechnician;
import com.hospital.api.exception.ResourceNotFoundException;
import com.hospital.api.repository.LabTechnicianRepository;
import com.hospital.api.security.CurrentUser;
import com.hospital.api.security.UserPrincipal;
import com.hospital.api.service.LabOrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;  // ADD THIS
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;  // ADD THIS

import java.time.LocalDate;  // ADD THIS
import java.util.List;  // ADD THIS
import java.util.UUID;

@RestController
@RequestMapping("/lab")
@RequiredArgsConstructor
@Tag(name = "Lab Technician", description = "Lab technician operation APIs")
@PreAuthorize("hasRole('LAB_TECHNICIAN')")
public class LabTechnicianController {

    private final LabOrderService labOrderService;
    private final LabTechnicianRepository labTechnicianRepository;

    @GetMapping("/queue")
    @Operation(summary = "Get lab queue - patients waiting for tests")
    public ResponseEntity<ApiResponse<List<LabQueueItemDTO>>> getLabQueue(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        if (date == null) {
            date = LocalDate.now();
        }
        List<LabQueueItemDTO> queue = labOrderService.getLabQueue(date);
        return ResponseEntity.ok(ApiResponse.success(queue));
    }

    @PostMapping("/orders/{orderId}/collect-sample")
    @Operation(summary = "Collect sample for a lab order")
    public ResponseEntity<ApiResponse<LabOrderDTO>> collectSample(
            @PathVariable UUID orderId,
            @CurrentUser UserPrincipal currentUser) {
        UUID technicianId = getTechnicianId(currentUser.getId());
        LabOrderDTO labOrder = labOrderService.collectSample(orderId, technicianId);
        return ResponseEntity.ok(ApiResponse.success("Sample collected successfully", labOrder));
    }

    @PostMapping(value = "/orders/{orderId}/upload-reports", consumes = "multipart/form-data")
    @Operation(summary = "Upload lab reports and complete order")
    public ResponseEntity<ApiResponse<Void>> uploadReports(
            @PathVariable UUID orderId,
            @RequestPart("files") List<MultipartFile> files,
            @CurrentUser UserPrincipal currentUser) {
        UUID technicianId = getTechnicianId(currentUser.getId());
        labOrderService.uploadReportsAndComplete(orderId, files, technicianId);
        return ResponseEntity.ok(ApiResponse.success("Reports uploaded and order completed", null));
    }

    @PostMapping("/results")
    @Operation(summary = "Submit lab result")
    public ResponseEntity<ApiResponse<LabResultDTO>> submitResult(
            @CurrentUser UserPrincipal currentUser,
            @Valid @RequestBody SubmitLabResultRequest request) {
        UUID technicianId = getTechnicianId(currentUser.getId());
        LabResultDTO result = labOrderService.submitResult(technicianId, request);
        return ResponseEntity.ok(ApiResponse.success("Result submitted successfully", result));
    }

    private UUID getTechnicianId(UUID userId) {
        LabTechnician technician = labTechnicianRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("LabTechnician", "userId", userId));
        return technician.getId();
    }
}