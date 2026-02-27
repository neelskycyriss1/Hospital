package com.hospital.api.controller;

import com.hospital.api.dto.common.ApiResponse;
import com.hospital.api.dto.reassignment.CaseReassignmentDTO;
import com.hospital.api.dto.reassignment.ReassignCaseRequest;
import com.hospital.api.dto.reassignment.SendBackRequest;
import com.hospital.api.security.CurrentUser;
import com.hospital.api.security.UserPrincipal;
import com.hospital.api.service.CaseReassignmentService;
import com.hospital.api.service.DoctorService;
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
@RequestMapping("/doctor/case-reassignment")
@RequiredArgsConstructor
@Tag(name = "Case Reassignment", description = "Doctor-to-doctor case referral and send-back")
public class CaseReassignmentController {

    private final CaseReassignmentService caseReassignmentService;
    private final DoctorService doctorService;

    @PostMapping
    @Operation(summary = "Reassign current case to another doctor")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<CaseReassignmentDTO>> reassignCase(
            @CurrentUser UserPrincipal currentUser,
            @Valid @RequestBody ReassignCaseRequest request) {
        UUID doctorId = doctorService.getDoctorByUserId(currentUser.getId()).getId();
        CaseReassignmentDTO dto = caseReassignmentService.reassignCase(doctorId, request);
        return ResponseEntity.ok(ApiResponse.success("Case reassigned successfully", dto));
    }

    @GetMapping("/my-referred-out")
    @Operation(summary = "List cases I referred out (pending or sent back)")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<List<CaseReassignmentDTO>>> getMyReferredOutCases(
            @CurrentUser UserPrincipal currentUser) {
        UUID doctorId = doctorService.getDoctorByUserId(currentUser.getId()).getId();
        List<CaseReassignmentDTO> list = caseReassignmentService.getMyReferredOutCases(doctorId);
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @GetMapping("/referred-to-me")
    @Operation(summary = "List cases referred to me")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<List<CaseReassignmentDTO>>> getReferredToMe(
            @CurrentUser UserPrincipal currentUser) {
        UUID doctorId = doctorService.getDoctorByUserId(currentUser.getId()).getId();
        List<CaseReassignmentDTO> list = caseReassignmentService.getReferredToMe(doctorId);
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @PostMapping("/referred/{referredAppointmentId}/send-back")
    @Operation(summary = "Send case back to referring doctor with notes")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<Void>> sendBackToFirstDoctor(
            @CurrentUser UserPrincipal currentUser,
            @PathVariable UUID referredAppointmentId,
            @Valid @RequestBody SendBackRequest request) {
        UUID doctorId = doctorService.getDoctorByUserId(currentUser.getId()).getId();
        caseReassignmentService.sendBackToFirstDoctor(referredAppointmentId, request, doctorId);
        return ResponseEntity.ok(ApiResponse.success("Case sent back to referring doctor", null));
    }

    @GetMapping("/by-source-appointment/{sourceAppointmentId}")
    @Operation(summary = "Get reassignment info by source appointment ID")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<CaseReassignmentDTO>> getBySourceAppointmentId(
            @PathVariable UUID sourceAppointmentId) {
        CaseReassignmentDTO dto = caseReassignmentService.getBySourceAppointmentId(sourceAppointmentId);
        return ResponseEntity.ok(ApiResponse.success(dto));
    }

    @GetMapping("/by-referred-appointment/{referredAppointmentId}")
    @Operation(summary = "Get reassignment info by referred appointment ID")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<CaseReassignmentDTO>> getByReferredAppointmentId(
            @PathVariable UUID referredAppointmentId) {
        CaseReassignmentDTO dto = caseReassignmentService.getByReferredAppointmentId(referredAppointmentId);
        return ResponseEntity.ok(ApiResponse.success(dto));
    }
}
