package com.hospital.api.controller;

import com.hospital.api.dto.common.ApiResponse;
import com.hospital.api.dto.common.PageResponse;
import com.hospital.api.dto.lab.*;
import com.hospital.api.security.CurrentUser;
import com.hospital.api.security.UserPrincipal;
import com.hospital.api.dto.admin.LabTestTypeDTO;
import com.hospital.api.service.AdminService;
import com.hospital.api.service.DoctorService;
import com.hospital.api.service.LabOrderService;
import com.hospital.api.service.PatientService;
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
@RequestMapping("/lab-orders")
@RequiredArgsConstructor
@Tag(name = "Lab Orders", description = "Laboratory order management APIs")
public class LabOrderController {

    private final LabOrderService labOrderService;
    private final DoctorService doctorService;
    private final PatientService patientService;
    private final AdminService adminService;

    @PostMapping
    @Operation(summary = "Create a new lab order")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<LabOrderDTO>> createLabOrder(
            @CurrentUser UserPrincipal currentUser,
            @Valid @RequestBody CreateLabOrderRequest request) {
        UUID doctorId = doctorService.getDoctorByUserId(currentUser.getId()).getId();
        LabOrderDTO labOrder = labOrderService.createLabOrder(doctorId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Lab order created successfully", labOrder));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get lab order by ID")
    @PreAuthorize("hasAnyRole('DOCTOR', 'LAB_TECHNICIAN', 'ADMIN')")
    public ResponseEntity<ApiResponse<LabOrderDTO>> getLabOrderById(@PathVariable UUID id) {
        LabOrderDTO labOrder = labOrderService.getLabOrderById(id);
        return ResponseEntity.ok(ApiResponse.success(labOrder));
    }

    @GetMapping("/number/{orderNumber}")
    @Operation(summary = "Get lab order by order number")
    @PreAuthorize("hasAnyRole('DOCTOR', 'LAB_TECHNICIAN', 'ADMIN')")
    public ResponseEntity<ApiResponse<LabOrderDTO>> getLabOrderByNumber(@PathVariable String orderNumber) {
        LabOrderDTO labOrder = labOrderService.getLabOrderByNumber(orderNumber);
        return ResponseEntity.ok(ApiResponse.success(labOrder));
    }

    @GetMapping("/my")
    @Operation(summary = "Get current patient's lab orders")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse<PageResponse<LabOrderDTO>>> getMyLabOrders(
            @CurrentUser UserPrincipal currentUser,
            @PageableDefault(size = 20) Pageable pageable) {
        UUID patientId = patientService.getPatientByUserId(currentUser.getId()).getId();
        PageResponse<LabOrderDTO> labOrders = labOrderService.getPatientLabOrders(patientId, pageable);
        return ResponseEntity.ok(ApiResponse.success(labOrders));
    }

    @GetMapping("/patient/{patientId}")
    @Operation(summary = "Get patient's lab orders")
    @PreAuthorize("hasAnyRole('DOCTOR', 'LAB_TECHNICIAN', 'ADMIN')")
    public ResponseEntity<ApiResponse<PageResponse<LabOrderDTO>>> getPatientLabOrders(
            @PathVariable UUID patientId,
            @PageableDefault(size = 20) Pageable pageable) {
        PageResponse<LabOrderDTO> labOrders = labOrderService.getPatientLabOrders(patientId, pageable);
        return ResponseEntity.ok(ApiResponse.success(labOrders));
    }

    @GetMapping("/pending")
    @Operation(summary = "Get pending lab orders")
    @PreAuthorize("hasAnyRole('LAB_TECHNICIAN', 'ADMIN')")
    public ResponseEntity<ApiResponse<PageResponse<LabOrderDTO>>> getPendingOrders(
            @PageableDefault(size = 20) Pageable pageable) {
        PageResponse<LabOrderDTO> labOrders = labOrderService.getPendingOrders(pageable);
        return ResponseEntity.ok(ApiResponse.success(labOrders));
    }

    @GetMapping("/my/results")
    @Operation(summary = "Get current patient's lab results")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse<List<LabResultDTO>>> getMyLabResults(@CurrentUser UserPrincipal currentUser) {
        UUID patientId = patientService.getPatientByUserId(currentUser.getId()).getId();
        List<LabResultDTO> results = labOrderService.getPatientResults(patientId);
        return ResponseEntity.ok(ApiResponse.success(results));
    }

    @GetMapping("/patient/{patientId}/results")
    @Operation(summary = "Get patient's lab results")
    @PreAuthorize("hasAnyRole('DOCTOR', 'LAB_TECHNICIAN', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<LabResultDTO>>> getPatientLabResults(@PathVariable UUID patientId) {
        List<LabResultDTO> results = labOrderService.getPatientResults(patientId);
        return ResponseEntity.ok(ApiResponse.success(results));
    }

    @GetMapping("/test-types")
    @Operation(summary = "Get all available lab test types")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<List<LabTestTypeDTO>>> getTestTypes() {
        List<LabTestTypeDTO> testTypes = adminService.getAllLabTestTypes();
        return ResponseEntity.ok(ApiResponse.success(testTypes));
    }

    @PostMapping("/quick-create")
    @Operation(summary = "Quick create lab order during consultation")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<LabOrderDTO>> quickCreateLabOrder(
            @CurrentUser UserPrincipal currentUser,
            @Valid @RequestBody CreateLabOrderRequest request) {
        UUID doctorId = doctorService.getDoctorByUserId(currentUser.getId()).getId();
        LabOrderDTO labOrder = labOrderService.createLabOrder(doctorId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Lab order created successfully", labOrder));
    }

    @PutMapping("/{id}/report-ready")
    @Operation(summary = "Mark lab order report as ready")
    @PreAuthorize("hasAnyRole('LAB_TECHNICIAN', 'ADMIN')")
    public ResponseEntity<ApiResponse<LabOrderDTO>> markReportReady(
            @PathVariable UUID id,
            @RequestParam String reportUrl,
            @RequestParam(required = false) String reportNotes) {
        LabOrderDTO labOrder = labOrderService.markReportReady(id, reportUrl, reportNotes);
        return ResponseEntity.ok(ApiResponse.success("Report marked as ready", labOrder));
    }

    @PutMapping("/{id}/review")
    @Operation(summary = "Mark lab order report as reviewed by doctor")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<LabOrderDTO>> markReviewedByDoctor(
            @PathVariable UUID id) {
        LabOrderDTO labOrder = labOrderService.markReviewedByDoctor(id);
        return ResponseEntity.ok(ApiResponse.success("Report reviewed successfully", labOrder));
    }

    @GetMapping("/report-ready")
    @Operation(summary = "Get all report-ready lab orders")
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<LabOrderDTO>>> getReportReadyOrders() {
        List<LabOrderDTO> labOrders = labOrderService.getReportReadyOrders();
        return ResponseEntity.ok(ApiResponse.success(labOrders));
    }

    @GetMapping("/unreviewed")
    @Operation(summary = "Get unreviewed reports for current doctor")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<List<LabOrderDTO>>> getUnreviewedReports(
            @CurrentUser UserPrincipal currentUser) {
        UUID doctorId = doctorService.getDoctorByUserId(currentUser.getId()).getId();
        List<LabOrderDTO> labOrders = labOrderService.getUnreviewedReports(doctorId);
        return ResponseEntity.ok(ApiResponse.success(labOrders));
    }
}
