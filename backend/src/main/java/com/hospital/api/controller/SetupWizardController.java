package com.hospital.api.controller;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.hospital.api.dto.common.ApiResponse;
import com.hospital.api.dto.setup.*;
import com.hospital.api.service.SetupService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/admin/setup")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Setup Wizard", description = "First-time admin setup wizard")
public class SetupWizardController {

    private final SetupService setupService;

    @GetMapping("/status")
    @Operation(summary = "Get setup status (whether wizard is completed and current step)")
    public ResponseEntity<ApiResponse<SetupStatusDTO>> getStatus() {
        SetupStatusDTO status = setupService.getSetupStatus();
        return ResponseEntity.ok(ApiResponse.success("Setup status", status));
    }

    @PostMapping("/step/1")
    @Operation(summary = "Submit Step 1 - Hospital identity")
    public ResponseEntity<ApiResponse<Void>> step1(@Valid @RequestBody SetupStep1Request request) {
        setupService.submitStep1(request);
        return ResponseEntity.ok(ApiResponse.success("Step 1 saved", null));
    }

    @PostMapping("/step/2")
    @Operation(summary = "Submit Step 2 - Branch and doctor mapping")
    public ResponseEntity<ApiResponse<Void>> step2(@Valid @RequestBody SetupStep2Request request) throws JsonProcessingException {
        setupService.submitStep2(request);
        return ResponseEntity.ok(ApiResponse.success("Step 2 saved", null));
    }

    @PostMapping("/step/3")
    @Operation(summary = "Submit Step 3 - Registration policy")
    public ResponseEntity<ApiResponse<Void>> step3(@Valid @RequestBody SetupStep3Request request) throws JsonProcessingException {
        setupService.submitStep3(request);
        return ResponseEntity.ok(ApiResponse.success("Step 3 saved", null));
    }

    @PostMapping("/step/4")
    @Operation(summary = "Submit Step 4 - Fee structure")
    public ResponseEntity<ApiResponse<Void>> step4(@Valid @RequestBody SetupStep4Request request) {
        setupService.submitStep4(request);
        return ResponseEntity.ok(ApiResponse.success("Step 4 saved", null));
    }

    @PostMapping("/step/5")
    @Operation(summary = "Submit Step 5 - Clinical definitions (departments and chief complaints)")
    public ResponseEntity<ApiResponse<Void>> step5(@Valid @RequestBody SetupStep5Request request) {
        setupService.submitStep5(request);
        return ResponseEntity.ok(ApiResponse.success("Step 5 saved", null));
    }

    @PostMapping("/complete")
    @Operation(summary = "Mark setup as complete (wizard will not show again)")
    public ResponseEntity<ApiResponse<Void>> complete() {
        setupService.completeSetup();
        return ResponseEntity.ok(ApiResponse.success("Setup completed", null));
    }

    @GetMapping("/branches")
    @Operation(summary = "Get branches saved in Step 2 (for editing wizard)")
    public ResponseEntity<ApiResponse<List<BranchInfoDTO>>> getBranches() {
        List<BranchInfoDTO> branches = setupService.getBranchesFromStep2();
        return ResponseEntity.ok(ApiResponse.success("Branches", branches));
    }
}
