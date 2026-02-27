package com.hospital.api.controller;

import com.hospital.api.dto.common.ApiResponse;
import com.hospital.api.dto.common.PageResponse;
import com.hospital.api.dto.exit.ExitSummaryDTO;
import com.hospital.api.dto.patient.PatientDTO;
import com.hospital.api.dto.prescription.PrescriptionDTO;
import com.hospital.api.dto.treatment.TreatmentPlanDTO;
import com.hospital.api.security.CurrentUser;
import com.hospital.api.security.UserPrincipal;
import com.hospital.api.service.PatientMedicalRecordService;
import com.hospital.api.service.PatientService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/patients")
@RequiredArgsConstructor
@Tag(name = "Patients", description = "Patient management APIs")
public class PatientController {

    private final PatientService patientService;
    private final PatientMedicalRecordService medicalRecordService;

    @GetMapping("/me")
    @Operation(summary = "Get current patient profile")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse<PatientDTO>> getCurrentPatient(@CurrentUser UserPrincipal currentUser) {
        PatientDTO patient = patientService.getPatientByUserId(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(patient));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get patient by ID")
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN')")
    public ResponseEntity<ApiResponse<PatientDTO>> getPatientById(@PathVariable UUID id) {
        PatientDTO patient = patientService.getPatientById(id);
        return ResponseEntity.ok(ApiResponse.success(patient));
    }

    @GetMapping("/mrn/{mrn}")
    @Operation(summary = "Get patient by MRN")
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN', 'LAB_TECHNICIAN')")
    public ResponseEntity<ApiResponse<PatientDTO>> getPatientByMrn(@PathVariable String mrn) {
        PatientDTO patient = patientService.getPatientByMrn(mrn);
        return ResponseEntity.ok(ApiResponse.success(patient));
    }

    @GetMapping
    @Operation(summary = "Get all patients (paginated)")
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN')")
    public ResponseEntity<ApiResponse<PageResponse<PatientDTO>>> getAllPatients(
            @PageableDefault(size = 20) Pageable pageable) {
        PageResponse<PatientDTO> patients = patientService.getAllPatients(pageable);
        return ResponseEntity.ok(ApiResponse.success(patients));
    }

    @GetMapping("/search")
    @Operation(summary = "Search patients")
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN')")
    public ResponseEntity<ApiResponse<PageResponse<PatientDTO>>> searchPatients(
            @RequestParam String query,
            @PageableDefault(size = 20) Pageable pageable) {
        PageResponse<PatientDTO> patients = patientService.searchPatients(query, pageable);
        return ResponseEntity.ok(ApiResponse.success(patients));
    }

    @PutMapping("/me")
    @Operation(summary = "Update current patient profile")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse<PatientDTO>> updateCurrentPatient(
            @CurrentUser UserPrincipal currentUser,
            @RequestBody PatientDTO dto) {
        PatientDTO currentPatient = patientService.getPatientByUserId(currentUser.getId());
        PatientDTO updated = patientService.updatePatient(currentPatient.getId(), dto);
        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", updated));
    }

    // ==================== Patient Self-Access Endpoints ====================

    @GetMapping("/me/treatment-plans")
    @Operation(summary = "Get current patient's treatment plans")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse<PageResponse<TreatmentPlanDTO>>> getMyTreatmentPlans(
            @CurrentUser UserPrincipal currentUser,
            @PageableDefault(size = 20, sort = "createdAt") Pageable pageable) {
        PatientDTO patient = patientService.getPatientByUserId(currentUser.getId());
        PageResponse<TreatmentPlanDTO> plans = medicalRecordService.getPatientTreatmentPlans(patient.getId(), pageable);
        return ResponseEntity.ok(ApiResponse.success(plans));
    }

    @GetMapping("/me/prescriptions")
    @Operation(summary = "Get current patient's prescriptions")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse<PageResponse<PrescriptionDTO>>> getMyPrescriptions(
            @CurrentUser UserPrincipal currentUser,
            @PageableDefault(size = 20, sort = "prescriptionDate") Pageable pageable) {
        PatientDTO patient = patientService.getPatientByUserId(currentUser.getId());
        PageResponse<PrescriptionDTO> prescriptions = medicalRecordService.getPatientPrescriptions(patient.getId(), pageable);
        return ResponseEntity.ok(ApiResponse.success(prescriptions));
    }

    @GetMapping("/me/exit-summaries")
    @Operation(summary = "Get current patient's exit summaries")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse<List<ExitSummaryDTO>>> getMyExitSummaries(
            @CurrentUser UserPrincipal currentUser) {
        PatientDTO patient = patientService.getPatientByUserId(currentUser.getId());
        List<ExitSummaryDTO> summaries = medicalRecordService.getPatientExitSummaries(patient.getId());
        return ResponseEntity.ok(ApiResponse.success(summaries));
    }
}
