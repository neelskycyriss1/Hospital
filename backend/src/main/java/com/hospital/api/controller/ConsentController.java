package com.hospital.api.controller;

import com.hospital.api.dto.common.ApiResponse;
import com.hospital.api.dto.consent.*;
import com.hospital.api.service.ConsentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/consent")
@RequiredArgsConstructor
@Tag(name = "Consent", description = "Consent management APIs")
public class ConsentController {

    private final ConsentService consentService;

    @PostMapping("/forms")
    @Operation(summary = "Create a consent form")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ConsentFormDTO>> createConsentForm(
            @Valid @RequestBody CreateConsentFormRequest request) {
        ConsentFormDTO form = consentService.createConsentForm(request);
        return ResponseEntity.ok(ApiResponse.success("Consent form created successfully", form));
    }

    @GetMapping("/forms")
    @Operation(summary = "Get all active consent forms")
    public ResponseEntity<ApiResponse<List<ConsentFormDTO>>> getActiveConsentForms() {
        List<ConsentFormDTO> forms = consentService.getActiveConsentForms();
        return ResponseEntity.ok(ApiResponse.success(forms));
    }

    @GetMapping("/forms/type/{formType}")
    @Operation(summary = "Get consent forms by type")
    public ResponseEntity<ApiResponse<List<ConsentFormDTO>>> getConsentFormsByType(
            @PathVariable String formType) {
        List<ConsentFormDTO> forms = consentService.getConsentFormsByType(formType);
        return ResponseEntity.ok(ApiResponse.success(forms));
    }

    @PostMapping("/patient/{patientId}/sign")
    @Operation(summary = "Sign a consent form for a patient")
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN')")
    public ResponseEntity<ApiResponse<PatientConsentDTO>> signConsent(
            @PathVariable UUID patientId,
            @Valid @RequestBody SignConsentRequest request,
            @RequestParam UUID doctorId) {
        PatientConsentDTO consent = consentService.signConsent(patientId, request, doctorId);
        return ResponseEntity.ok(ApiResponse.success("Consent signed successfully", consent));
    }

    @PutMapping("/{consentId}/revoke")
    @Operation(summary = "Revoke a consent")
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN', 'PATIENT')")
    public ResponseEntity<ApiResponse<PatientConsentDTO>> revokeConsent(
            @PathVariable UUID consentId,
            @RequestBody Map<String, String> body) {
        String reason = body.getOrDefault("reason", null);
        PatientConsentDTO consent = consentService.revokeConsent(consentId, reason);
        return ResponseEntity.ok(ApiResponse.success("Consent revoked successfully", consent));
    }

    @GetMapping("/patient/{patientId}")
    @Operation(summary = "Get all consents for a patient")
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN', 'PATIENT')")
    public ResponseEntity<ApiResponse<List<PatientConsentDTO>>> getPatientConsents(
            @PathVariable UUID patientId) {
        List<PatientConsentDTO> consents = consentService.getPatientConsents(patientId);
        return ResponseEntity.ok(ApiResponse.success(consents));
    }

    @GetMapping("/appointment/{appointmentId}")
    @Operation(summary = "Get consents for an appointment")
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<PatientConsentDTO>>> getAppointmentConsents(
            @PathVariable UUID appointmentId) {
        List<PatientConsentDTO> consents = consentService.getAppointmentConsents(appointmentId);
        return ResponseEntity.ok(ApiResponse.success(consents));
    }

    @GetMapping("/patient/{patientId}/check/{consentFormId}")
    @Operation(summary = "Check if patient has signed a consent form")
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN')")
    public ResponseEntity<ApiResponse<Boolean>> hasSignedConsent(
            @PathVariable UUID patientId,
            @PathVariable UUID consentFormId) {
        boolean signed = consentService.hasSignedConsent(patientId, consentFormId);
        return ResponseEntity.ok(ApiResponse.success(signed));
    }
}
