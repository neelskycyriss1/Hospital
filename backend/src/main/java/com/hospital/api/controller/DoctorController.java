package com.hospital.api.controller;

import com.hospital.api.dto.common.ApiResponse;
import com.hospital.api.dto.common.PageResponse;
import com.hospital.api.dto.doctor.DoctorDTO;
import com.hospital.api.dto.timeslot.TimeSlotDTO;
import com.hospital.api.dto.treatment.DepartmentTreatmentTemplateDTO;
import com.hospital.api.security.CurrentUser;
import com.hospital.api.security.UserPrincipal;
import com.hospital.api.service.DepartmentTreatmentPlanService;
import com.hospital.api.service.DoctorService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/doctors")
@RequiredArgsConstructor
@Tag(name = "Doctors", description = "Doctor management and availability APIs")
public class DoctorController {

    private final DoctorService doctorService;
    private final DepartmentTreatmentPlanService departmentTreatmentPlanService;

    @GetMapping("/me")
    @Operation(summary = "Get current doctor profile")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<DoctorDTO>> getCurrentDoctor(@CurrentUser UserPrincipal currentUser) {
        DoctorDTO doctor = doctorService.getDoctorByUserId(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(doctor));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get doctor by ID")
    public ResponseEntity<ApiResponse<DoctorDTO>> getDoctorById(@PathVariable UUID id) {
        DoctorDTO doctor = doctorService.getDoctorById(id);
        return ResponseEntity.ok(ApiResponse.success(doctor));
    }

    @GetMapping
    @Operation(summary = "Get all doctors (paginated)")
    public ResponseEntity<ApiResponse<PageResponse<DoctorDTO>>> getAllDoctors(
            @PageableDefault(size = 20) Pageable pageable) {
        PageResponse<DoctorDTO> doctors = doctorService.getAllDoctors(pageable);
        return ResponseEntity.ok(ApiResponse.success(doctors));
    }

    @GetMapping("/available")
    @Operation(summary = "Get available doctors")
    public ResponseEntity<ApiResponse<List<DoctorDTO>>> getAvailableDoctors() {
        List<DoctorDTO> doctors = doctorService.getAvailableDoctors();
        return ResponseEntity.ok(ApiResponse.success(doctors));
    }

    @GetMapping("/department/{departmentId}")
    @Operation(summary = "Get doctors by department")
    public ResponseEntity<ApiResponse<List<DoctorDTO>>> getDoctorsByDepartment(@PathVariable UUID departmentId) {
        List<DoctorDTO> doctors = doctorService.getDoctorsByDepartment(departmentId);
        return ResponseEntity.ok(ApiResponse.success(doctors));
    }

    @GetMapping("/specialization/{specialization}")
    @Operation(summary = "Get doctors by specialization")
    public ResponseEntity<ApiResponse<List<DoctorDTO>>> getDoctorsBySpecialization(@PathVariable String specialization) {
        List<DoctorDTO> doctors = doctorService.getDoctorsBySpecialization(specialization);
        return ResponseEntity.ok(ApiResponse.success(doctors));
    }

    @GetMapping("/search")
    @Operation(summary = "Search doctors")
    public ResponseEntity<ApiResponse<PageResponse<DoctorDTO>>> searchDoctors(
            @RequestParam String query,
            @PageableDefault(size = 20) Pageable pageable) {
        PageResponse<DoctorDTO> doctors = doctorService.searchDoctors(query, pageable);
        return ResponseEntity.ok(ApiResponse.success(doctors));
    }

    @GetMapping("/{id}/slots")
    @Operation(summary = "Get available time slots for a doctor on a specific date")
    public ResponseEntity<ApiResponse<List<TimeSlotDTO>>> getAvailableSlots(
            @PathVariable UUID id,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        List<TimeSlotDTO> slots = doctorService.getAvailableSlots(id, date);
        return ResponseEntity.ok(ApiResponse.success(slots));
    }

    @GetMapping("/departments/{departmentId}/treatment-templates")
    @Operation(summary = "Get default treatment plan templates for a department")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<List<DepartmentTreatmentTemplateDTO>>> getDepartmentTreatmentTemplates(
            @PathVariable UUID departmentId) {
        List<DepartmentTreatmentTemplateDTO> templates = 
                departmentTreatmentPlanService.getDefaultTemplatesByDepartment(departmentId);
        return ResponseEntity.ok(ApiResponse.success(templates));
    }
}
