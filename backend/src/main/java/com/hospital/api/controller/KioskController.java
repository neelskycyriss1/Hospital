package com.hospital.api.controller;

import com.hospital.api.dto.common.ApiResponse;
import com.hospital.api.dto.kiosk.KioskAutoCheckInRequest;
import com.hospital.api.dto.kiosk.KioskAutoCheckInResponse;
import com.hospital.api.dto.kiosk.KioskCheckInRequest;
import com.hospital.api.dto.walkin.WalkInResponse;
import com.hospital.api.security.CurrentUser;
import com.hospital.api.security.UserPrincipal;
import com.hospital.api.service.KioskService;
import com.hospital.api.service.PatientService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/kiosk")
@RequiredArgsConstructor
@Tag(name = "Kiosk", description = "Self-service kiosk APIs for QR code based patient check-in")
public class KioskController {

    private final KioskService kioskService;
    private final PatientService patientService;

    @PostMapping("/auto-checkin")
    @Operation(summary = "Auto check-in via OTP",
            description = "Verifies phone OTP and automatically checks in today's scheduled appointments")
    public ResponseEntity<ApiResponse<KioskAutoCheckInResponse>> autoCheckIn(
            @Valid @RequestBody KioskAutoCheckInRequest request) {
        KioskAutoCheckInResponse response = kioskService.autoCheckIn(request);
        return ResponseEntity.ok(ApiResponse.success(response.getMessage(), response));
    }

    @PostMapping("/walk-in")
    @Operation(summary = "Kiosk walk-in check-in",
            description = "Check-in as walk-in from kiosk for patients without an appointment")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse<WalkInResponse>> kioskWalkIn(
            @CurrentUser UserPrincipal currentUser,
            @Valid @RequestBody KioskCheckInRequest request) {
        UUID patientId = patientService.getPatientByUserId(currentUser.getId()).getId();
        WalkInResponse response = kioskService.kioskWalkIn(patientId, request);
        return ResponseEntity.ok(ApiResponse.success("Checked in successfully", response));
    }
}
