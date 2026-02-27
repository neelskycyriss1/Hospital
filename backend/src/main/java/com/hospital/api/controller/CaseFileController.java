package com.hospital.api.controller;

import com.hospital.api.dto.casefile.CaseFileDTO;
import com.hospital.api.dto.casefile.CaseFileLinkDTO;
import com.hospital.api.dto.common.ApiResponse;
import com.hospital.api.dto.patient.PatientDTO;
import com.hospital.api.security.CurrentUser;
import com.hospital.api.security.UserPrincipal;
import com.hospital.api.service.CaseFileService;
import com.hospital.api.service.NotificationService;
import com.hospital.api.service.PatientService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/case-file")
@RequiredArgsConstructor
@Tag(name = "Case File", description = "Digital case file APIs for patients")
public class CaseFileController {

    private final CaseFileService caseFileService;
    private final PatientService patientService;
    private final NotificationService notificationService;

    @GetMapping("/my")
    @Operation(summary = "Get current patient's case file")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse<CaseFileDTO>> getMyCaseFile(@CurrentUser UserPrincipal currentUser) {
        PatientDTO patient = patientService.getPatientByUserId(currentUser.getId());
        CaseFileDTO caseFile = caseFileService.generateCaseFile(patient.getId());
        return ResponseEntity.ok(ApiResponse.success(caseFile));
    }

    @GetMapping("/patient/{patientId}")
    @Operation(summary = "Get patient's case file (doctor/admin access)")
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN')")
    public ResponseEntity<ApiResponse<CaseFileDTO>> getPatientCaseFile(@PathVariable UUID patientId) {
        CaseFileDTO caseFile = caseFileService.generateCaseFile(patientId);
        return ResponseEntity.ok(ApiResponse.success(caseFile));
    }

    @PostMapping("/my/share")
    @Operation(summary = "Generate shareable link for current patient's case file")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse<CaseFileLinkDTO>> generateMyShareableLink(@CurrentUser UserPrincipal currentUser) {
        PatientDTO patient = patientService.getPatientByUserId(currentUser.getId());
        CaseFileLinkDTO link = caseFileService.generateShareableLink(patient.getId());
        return ResponseEntity.ok(ApiResponse.success("Shareable link generated successfully", link));
    }

    @PostMapping("/patient/{patientId}/share")
    @Operation(summary = "Generate shareable link for patient's case file (doctor access)")
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN')")
    public ResponseEntity<ApiResponse<CaseFileLinkDTO>> generatePatientShareableLink(@PathVariable UUID patientId) {
        CaseFileLinkDTO link = caseFileService.generateShareableLink(patientId);
        return ResponseEntity.ok(ApiResponse.success("Shareable link generated successfully", link));
    }

    @PostMapping("/patient/{patientId}/share-whatsapp")
    @Operation(summary = "Generate and send shareable link via WhatsApp")
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN')")
    public ResponseEntity<ApiResponse<CaseFileLinkDTO>> shareViaWhatsApp(@PathVariable UUID patientId) {
        CaseFileLinkDTO link = caseFileService.generateShareableLink(patientId);
        
        // Get patient and send WhatsApp notification
        PatientDTO patientDTO = patientService.getPatientById(patientId);
        com.hospital.api.entity.Patient patient = new com.hospital.api.entity.Patient();
        patient.setId(patientId);
        patient.setFirstName(patientDTO.getFirstName());
        patient.setLastName(patientDTO.getLastName());
        // Note: The NotificationService will fetch the full patient entity
        
        notificationService.sendCaseFileLinkNotification(
            patientService.getPatientEntity(patientId), 
            link.getUrl()
        );
        
        return ResponseEntity.ok(ApiResponse.success("Case file link sent via WhatsApp", link));
    }

    @DeleteMapping("/my/tokens")
    @Operation(summary = "Revoke all my shareable links")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse<Void>> revokeMyTokens(@CurrentUser UserPrincipal currentUser) {
        PatientDTO patient = patientService.getPatientByUserId(currentUser.getId());
        caseFileService.revokePatientTokens(patient.getId());
        return ResponseEntity.ok(ApiResponse.success("All shareable links have been revoked", null));
    }

    @PutMapping("/tokens/{tokenId}/revoke")
    @Operation(summary = "Revoke a specific case file token")
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN', 'PATIENT')")
    public ResponseEntity<ApiResponse<Void>> revokeToken(@PathVariable UUID tokenId) {
        caseFileService.revokeToken(tokenId);
        return ResponseEntity.ok(ApiResponse.success("Token has been revoked", null));
    }
}
