package com.hospital.api.controller;

import com.hospital.api.dto.common.ApiResponse;
import com.hospital.api.dto.queue.QueueEntryDTO;
import com.hospital.api.security.CurrentUser;
import com.hospital.api.security.UserPrincipal;
import com.hospital.api.service.DoctorService;
import com.hospital.api.service.PatientService;
import com.hospital.api.service.QueueService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/queue")
@RequiredArgsConstructor
@Tag(name = "Queue", description = "Hospital queue management APIs")
public class QueueController {

    private final QueueService queueService;
    private final DoctorService doctorService;
    private final PatientService patientService;

    @GetMapping("/my-status")
    @Operation(summary = "Get current patient's queue status")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse<QueueEntryDTO>> getMyQueueStatus(@CurrentUser UserPrincipal currentUser) {
        UUID patientId = patientService.getPatientByUserId(currentUser.getId()).getId();
        QueueEntryDTO queueEntry = queueService.getPatientQueueStatus(patientId);
        return ResponseEntity.ok(ApiResponse.success(queueEntry));
    }

    @GetMapping("/doctor/{doctorId}")
    @Operation(summary = "Get doctor's queue for today")
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<QueueEntryDTO>>> getDoctorQueue(@PathVariable UUID doctorId) {
        List<QueueEntryDTO> queue = queueService.getDoctorQueue(doctorId, LocalDate.now());
        return ResponseEntity.ok(ApiResponse.success(queue));
    }

    @GetMapping("/doctor/{doctorId}/waiting")
    @Operation(summary = "Get doctor's waiting queue")
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<QueueEntryDTO>>> getDoctorWaitingQueue(@PathVariable UUID doctorId) {
        List<QueueEntryDTO> queue = queueService.getDoctorWaitingQueue(doctorId);
        return ResponseEntity.ok(ApiResponse.success(queue));
    }

    @GetMapping("/doctor/{doctorId}/date/{date}")
    @Operation(summary = "Get doctor's queue for a specific date")
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<QueueEntryDTO>>> getDoctorQueueForDate(
            @PathVariable UUID doctorId,
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        List<QueueEntryDTO> queue = queueService.getDoctorQueue(doctorId, date);
        return ResponseEntity.ok(ApiResponse.success(queue));
    }

    @GetMapping("/department/{departmentId}")
    @Operation(summary = "Get department queue for today")
    @PreAuthorize("hasAnyRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<QueueEntryDTO>>> getDepartmentQueue(@PathVariable UUID departmentId) {
        List<QueueEntryDTO> queue = queueService.getDepartmentQueue(departmentId, LocalDate.now());
        return ResponseEntity.ok(ApiResponse.success(queue));
    }

    @GetMapping("/admin")
    @Operation(summary = "Get all queue entries for a date (all doctors, all departments)")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<QueueEntryDTO>>> getAdminQueue(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        LocalDate targetDate = date != null ? date : LocalDate.now();
        List<QueueEntryDTO> queue = queueService.getAllQueuesForDate(targetDate);
        return ResponseEntity.ok(ApiResponse.success(queue));
    }

    @PostMapping("/doctor/call-next")
    @Operation(summary = "Call next patient in queue")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<QueueEntryDTO>> callNextPatient(@CurrentUser UserPrincipal currentUser) {
        UUID doctorId = doctorService.getDoctorByUserId(currentUser.getId()).getId();
        QueueEntryDTO queueEntry = queueService.callNextPatient(doctorId);
        return ResponseEntity.ok(ApiResponse.success("Patient called", queueEntry));
    }

    @PostMapping("/{queueId}/call")
    @Operation(summary = "Call a specific patient in queue")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<QueueEntryDTO>> callPatient(@PathVariable UUID queueId) {
        QueueEntryDTO queueEntry = queueService.callPatient(queueId);
        return ResponseEntity.ok(ApiResponse.success("Patient called", queueEntry));
    }

    @PostMapping("/{queueId}/start-consultation")
    @Operation(summary = "Start consultation")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<QueueEntryDTO>> startConsultation(@PathVariable UUID queueId) {
        QueueEntryDTO queueEntry = queueService.startConsultation(queueId);
        return ResponseEntity.ok(ApiResponse.success("Consultation started", queueEntry));
    }

    @PostMapping("/{queueId}/complete")
    @Operation(summary = "Complete consultation")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<QueueEntryDTO>> completeConsultation(
            @PathVariable UUID queueId,
            @RequestParam(required = false) String notes) {
        QueueEntryDTO queueEntry = queueService.completeConsultation(queueId, notes);
        return ResponseEntity.ok(ApiResponse.success("Consultation completed", queueEntry));
    }

    @PostMapping("/{queueId}/skip")
    @Operation(summary = "Skip patient in queue")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<QueueEntryDTO>> skipPatient(
            @PathVariable UUID queueId,
            @RequestParam(required = false) String reason) {
        QueueEntryDTO queueEntry = queueService.skipPatient(queueId, reason);
        return ResponseEntity.ok(ApiResponse.success("Patient skipped", queueEntry));
    }
    @PostMapping("/{queueId}/patient-not-available")
    @Operation(summary = "Mark called patient as not available; move back to waiting queue")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<QueueEntryDTO>> patientNotAvailable(@PathVariable UUID queueId) {
        QueueEntryDTO queueEntry = queueService.patientNotAvailable(queueId);
        return ResponseEntity.ok(ApiResponse.success("Patient moved back to waiting queue", queueEntry));
    }
    @GetMapping("/doctor/{doctorId}/waiting-count")
    @Operation(summary = "Get waiting count for a doctor")
    public ResponseEntity<ApiResponse<Long>> getWaitingCount(@PathVariable UUID doctorId) {
        long count = queueService.getWaitingCount(doctorId);
        return ResponseEntity.ok(ApiResponse.success(count));
    }
}
