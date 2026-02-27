package com.hospital.api.controller;

import com.hospital.api.dto.appointment.AppointmentDTO;
import com.hospital.api.dto.appointment.BookAppointmentRequest;
import com.hospital.api.dto.casecompletion.CaseCompletionResponse;
import com.hospital.api.dto.casecompletion.CompleteCaseRequest;
import com.hospital.api.dto.common.ApiResponse;
import com.hospital.api.dto.common.PageResponse;
import com.hospital.api.security.CurrentUser;
import com.hospital.api.security.UserPrincipal;
import com.hospital.api.service.AppointmentService;
import com.hospital.api.service.CaseCompletionService;
import com.hospital.api.service.DoctorService;
import com.hospital.api.service.PatientService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/appointments")
@RequiredArgsConstructor
@Tag(name = "Appointments", description = "Appointment booking and management APIs")
public class AppointmentController {

    private final AppointmentService appointmentService;
    private final PatientService patientService;
    private final DoctorService doctorService;
    private final CaseCompletionService caseCompletionService;

    @PostMapping
    @Operation(summary = "Book a new appointment")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse<AppointmentDTO>> bookAppointment(
            @CurrentUser UserPrincipal currentUser,
            @Valid @RequestBody BookAppointmentRequest request) {
        UUID patientId = patientService.getPatientByUserId(currentUser.getId()).getId();
        AppointmentDTO appointment = appointmentService.bookAppointment(patientId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Appointment booked successfully", appointment));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get appointment by ID")
    public ResponseEntity<ApiResponse<AppointmentDTO>> getAppointmentById(@PathVariable UUID id) {
        AppointmentDTO appointment = appointmentService.getAppointmentById(id);
        return ResponseEntity.ok(ApiResponse.success(appointment));
    }

    @GetMapping("/my")
    @Operation(summary = "Get current patient's appointments")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse<PageResponse<AppointmentDTO>>> getMyAppointments(
            @CurrentUser UserPrincipal currentUser,
            @PageableDefault(size = 20) Pageable pageable) {
        UUID patientId = patientService.getPatientByUserId(currentUser.getId()).getId();
        PageResponse<AppointmentDTO> appointments = appointmentService.getPatientAppointments(patientId, pageable);
        return ResponseEntity.ok(ApiResponse.success(appointments));
    }

    @GetMapping("/doctor/{doctorId}")
    @Operation(summary = "Get doctor's appointments")
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN')")
    public ResponseEntity<ApiResponse<PageResponse<AppointmentDTO>>> getDoctorAppointments(
            @PathVariable UUID doctorId,
            @PageableDefault(size = 20) Pageable pageable) {
        PageResponse<AppointmentDTO> appointments = appointmentService.getDoctorAppointments(doctorId, pageable);
        return ResponseEntity.ok(ApiResponse.success(appointments));
    }

    @GetMapping("/doctor/{doctorId}/date/{date}")
    @Operation(summary = "Get doctor's appointments for a specific date")
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<AppointmentDTO>>> getDoctorAppointmentsForDate(
            @PathVariable UUID doctorId,
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        List<AppointmentDTO> appointments = appointmentService.getDoctorAppointmentsForDate(doctorId, date);
        return ResponseEntity.ok(ApiResponse.success(appointments));
    }

    @PostMapping("/{id}/check-in")
    @Operation(summary = "Check in for an appointment")
    @PreAuthorize("hasAnyRole('PATIENT', 'ADMIN')")
    public ResponseEntity<ApiResponse<AppointmentDTO>> checkIn(@PathVariable UUID id) {
        AppointmentDTO appointment = appointmentService.checkIn(id);
        return ResponseEntity.ok(ApiResponse.success("Checked in successfully", appointment));
    }

    @PostMapping("/{id}/cancel")
    @Operation(summary = "Cancel an appointment")
    public ResponseEntity<ApiResponse<AppointmentDTO>> cancelAppointment(
            @PathVariable UUID id,
            @CurrentUser UserPrincipal currentUser,
            @RequestParam(required = false) String reason) {
        AppointmentDTO appointment = appointmentService.cancelAppointment(id, currentUser.getId(), reason);
        return ResponseEntity.ok(ApiResponse.success("Appointment cancelled", appointment));
    }

    @PostMapping("/{id}/start-consultation")
    @Operation(summary = "Start consultation for an appointment")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<AppointmentDTO>> startConsultation(@PathVariable UUID id) {
        AppointmentDTO appointment = appointmentService.startConsultation(id);
        return ResponseEntity.ok(ApiResponse.success("Consultation started", appointment));
    }

    @PostMapping("/{id}/complete-consultation")
    @Operation(summary = "Complete consultation for an appointment")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<AppointmentDTO>> completeConsultation(
            @PathVariable UUID id,
            @RequestParam(required = false) String notes) {
        AppointmentDTO appointment = appointmentService.completeConsultation(id, notes);
        return ResponseEntity.ok(ApiResponse.success("Consultation completed", appointment));
    }

    @PostMapping("/{id}/no-show")
    @Operation(summary = "Mark patient as no-show")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<AppointmentDTO>> markNoShow(
            @PathVariable UUID id,
            @RequestParam(required = false) String reason) {
        AppointmentDTO appointment = appointmentService.markNoShow(id, reason);
        return ResponseEntity.ok(ApiResponse.success("Marked as no-show", appointment));
    }

    @GetMapping("/admin/upcoming")
    @Operation(summary = "Get upcoming appointments for all doctors (next 7 days)")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<AppointmentDTO>>> getAdminUpcomingAppointments() {
        LocalDate from = LocalDate.now().plusDays(1);
        LocalDate to = from.plusDays(6);
        List<AppointmentDTO> appointments = appointmentService.getUpcomingAppointmentsForAdmin(from, to);
        return ResponseEntity.ok(ApiResponse.success(appointments));
    }

    @GetMapping("/admin/today-scheduled")
    @Operation(summary = "Get today's scheduled (not yet checked in) appointments for all doctors")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<AppointmentDTO>>> getAdminTodayScheduled() {
        List<AppointmentDTO> dtos = appointmentService.getTodayScheduledForAdmin();
        return ResponseEntity.ok(ApiResponse.success(dtos));
    }

    @PostMapping("/follow-up")
    @Operation(summary = "Schedule a follow-up appointment")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<AppointmentDTO>> scheduleFollowUp(
            @CurrentUser UserPrincipal currentUser,
            @RequestParam UUID patientId,
            @RequestParam(required = false) UUID currentAppointmentId,
            @RequestParam LocalDate followUpDate,
            @RequestParam LocalTime startTime,
            @RequestParam(required = false) String reason) {
        UUID doctorId = doctorService.getDoctorByUserId(currentUser.getId()).getId();
        AppointmentDTO appointment = appointmentService.scheduleFollowUpAppointment(
                doctorId, patientId, currentAppointmentId, followUpDate, startTime, reason);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Follow-up appointment scheduled successfully", appointment));
    }

    @PostMapping("/{id}/complete-case")
    @Operation(summary = "Complete case workflow - generate bill and exit summary")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<CaseCompletionResponse>> completeCase(
            @CurrentUser UserPrincipal currentUser,
            @PathVariable UUID id,
            @Valid @RequestBody CompleteCaseRequest request) {
        UUID doctorId = doctorService.getDoctorByUserId(currentUser.getId()).getId();
        CaseCompletionResponse response = caseCompletionService.completeCase(id, doctorId, request);
        return ResponseEntity.ok(ApiResponse.success("Case completed successfully", response));
    }
}
