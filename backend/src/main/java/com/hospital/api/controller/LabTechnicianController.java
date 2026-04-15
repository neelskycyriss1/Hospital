package com.hospital.api.controller;

import com.hospital.api.dto.common.ApiResponse;
import com.hospital.api.dto.lab.LabOrderDTO;
import com.hospital.api.dto.lab.LabResultDTO;
import com.hospital.api.dto.lab.LabQueueItemDTO;
import com.hospital.api.dto.lab.SubmitLabResultRequest;
import com.hospital.api.dto.patient.PatientAttachmentDTO;
import com.hospital.api.entity.LabTechnician;
import com.hospital.api.entity.PatientAttachment;
import com.hospital.api.exception.ResourceNotFoundException;
import com.hospital.api.repository.LabTechnicianRepository;
import com.hospital.api.security.CurrentUser;
import com.hospital.api.security.UserPrincipal;
import com.hospital.api.service.LabOrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import com.hospital.api.dto.common.PageResponse;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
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

    @PostMapping(value = "/orders/{orderId}/attach", consumes = "multipart/form-data")
    @Operation(summary = "Attach files to a lab order without completing it")
    public ResponseEntity<ApiResponse<List<PatientAttachmentDTO>>> attachFiles(
            @PathVariable UUID orderId,
            @RequestPart("files") List<MultipartFile> files,
            @CurrentUser UserPrincipal currentUser) {
        UUID technicianId = getTechnicianId(currentUser.getId());
        labOrderService.attachReports(orderId, files, technicianId);
        List<PatientAttachmentDTO> attachments = labOrderService.getLabOrderAttachments(orderId)
                .stream().map(this::mapAttachmentToDTO).toList();
        return ResponseEntity.ok(ApiResponse.success("Files attached successfully", attachments));
    }

    @GetMapping("/orders/{orderId}/attachments")
    @Operation(summary = "List all attachments for a lab order")
    public ResponseEntity<ApiResponse<List<PatientAttachmentDTO>>> getOrderAttachments(
            @PathVariable UUID orderId) {
        List<PatientAttachmentDTO> attachments = labOrderService.getLabOrderAttachments(orderId)
                .stream().map(this::mapAttachmentToDTO).toList();
        return ResponseEntity.ok(ApiResponse.success(attachments));
    }

    @DeleteMapping("/orders/attachments/{attachmentId}")
    @Operation(summary = "Delete an attachment uploaded by this technician")
    public ResponseEntity<ApiResponse<Void>> deleteAttachment(
            @PathVariable UUID attachmentId,
            @CurrentUser UserPrincipal currentUser) {
        UUID technicianId = getTechnicianId(currentUser.getId());
        labOrderService.deleteLabOrderAttachment(attachmentId, technicianId);
        return ResponseEntity.ok(ApiResponse.success("Attachment deleted", null));
    }

    @GetMapping("/completed-orders")
    @Operation(summary = "Get completed lab orders")
    public ResponseEntity<ApiResponse<PageResponse<LabOrderDTO>>> getCompletedOrders(
            @PageableDefault(size = 20) Pageable pageable) {
        PageResponse<LabOrderDTO> orders = labOrderService.getCompletedOrders(pageable);
        return ResponseEntity.ok(ApiResponse.success(orders));
    }

    @GetMapping("/all-orders")
    @Operation(summary = "Get all lab orders")
    public ResponseEntity<ApiResponse<PageResponse<LabOrderDTO>>> getAllOrders(
            @PageableDefault(size = 50) Pageable pageable) {
        PageResponse<LabOrderDTO> orders = labOrderService.getAllOrders(pageable);
        return ResponseEntity.ok(ApiResponse.success(orders));
    }

    @GetMapping("/stats")
    @Operation(summary = "Get lab dashboard stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getLabStats() {
        Map<String, Object> stats = labOrderService.getLabStats();
        return ResponseEntity.ok(ApiResponse.success(stats));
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

    private PatientAttachmentDTO mapAttachmentToDTO(PatientAttachment a) {
        return PatientAttachmentDTO.builder()
                .id(a.getId())
                .patientId(a.getPatient().getId())
                .labOrderId(a.getLabOrder() != null ? a.getLabOrder().getId() : null)
                .fileName(a.getFileName())
                .originalFileName(a.getOriginalFileName())
                .fileType(a.getFileType())
                .fileSize(a.getFileSize())
                .filePath(a.getFilePath())
                .attachmentType(a.getAttachmentType())
                .title(a.getTitle())
                .description(a.getDescription())
                .reportDate(a.getReportDate())
                .uploadedByLabTechId(a.getUploadedByLabTech() != null ? a.getUploadedByLabTech().getId() : null)
                .uploadedByLabTechName(a.getUploadedByLabTech() != null ? a.getUploadedByLabTech().getFullName() : null)
                .createdAt(a.getCreatedAt())
                .build();
    }
}