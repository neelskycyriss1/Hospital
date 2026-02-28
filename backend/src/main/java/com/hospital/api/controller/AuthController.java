package com.hospital.api.controller;

import com.hospital.api.dto.auth.AuthResponse;
import com.hospital.api.dto.auth.ForgotPasswordRequest;
import com.hospital.api.dto.auth.LoginRequest;
import com.hospital.api.dto.auth.PatientOtpLoginRequest;
import com.hospital.api.dto.auth.RegisterRequest;
import com.hospital.api.dto.auth.ResetPasswordRequest;
import com.hospital.api.dto.auth.VerifyResetOtpRequest;
import com.hospital.api.dto.common.ApiResponse;
import com.hospital.api.security.CurrentUser;
import com.hospital.api.security.UserPrincipal;
import com.hospital.api.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "Authentication and registration APIs")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    @Operation(summary = "Register a new patient")
    public ResponseEntity<ApiResponse<AuthResponse>> register(@Valid @RequestBody RegisterRequest request) {
        AuthResponse response = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Registration successful", response));
    }

    @PostMapping("/login")
    @Operation(summary = "Login with email and password")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody LoginRequest request) {
        AuthResponse response = authService.login(request);
        return ResponseEntity.ok(ApiResponse.success("Login successful", response));
    }

    @PostMapping("/patient-otp-login")
    @Operation(summary = "Login existing patient using OTP verification token")
    public ResponseEntity<ApiResponse<AuthResponse>> patientOtpLogin(
            @Valid @RequestBody PatientOtpLoginRequest request) {
        AuthResponse response = authService.loginWithOtp(request.phoneNumber(), request.verificationToken());
        return ResponseEntity.ok(ApiResponse.success("Login successful", response));
    }

    @PostMapping("/refresh")
    @Operation(summary = "Refresh access token")
    public ResponseEntity<ApiResponse<AuthResponse>> refreshToken(@RequestHeader("Refresh-Token") String refreshToken) {
        AuthResponse response = authService.refreshToken(refreshToken);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping("/logout")
    @Operation(summary = "Logout and invalidate tokens")
    public ResponseEntity<ApiResponse<Void>> logout(@CurrentUser UserPrincipal currentUser) {
        authService.logout(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success("Logout successful", null));
    }

    @PostMapping("/setup-test-doctor")
    @Operation(summary = "Create a test doctor account (for development only)")
    public ResponseEntity<ApiResponse<Map<String, String>>> setupTestDoctor() {
        Map<String, String> credentials = authService.createTestDoctor();
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Test doctor created successfully", credentials));
    }

    @PostMapping("/update-password")
    @Operation(summary = "Update user password (for development/testing)")
    public ResponseEntity<ApiResponse<Map<String, String>>> updatePassword(
            @RequestParam String email,
            @RequestParam String newPassword) {
        Map<String, String> result = authService.updateUserPassword(email, newPassword);
        return ResponseEntity.ok(ApiResponse.success("Password updated successfully", result));
    }

    @GetMapping("/check-user")
    @Operation(summary = "Check if user exists and get details (for debugging)")
    public ResponseEntity<ApiResponse<Map<String, Object>>> checkUser(@RequestParam String email) {
        Map<String, Object> result = authService.checkUserExists(email);
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @PostMapping("/reset-all-doctor-passwords")
    @Operation(summary = "Reset all doctor passwords (for development/testing)")
    public ResponseEntity<ApiResponse<Map<String, Object>>> resetAllDoctorPasswords(
            @RequestParam(defaultValue = "password123") String newPassword) {
        Map<String, Object> result = authService.resetAllDoctorPasswords(newPassword);
        return ResponseEntity.ok(ApiResponse.success("All doctor passwords reset successfully", result));
    }

    @PostMapping("/forgot-password")
    @Operation(summary = "Request password reset – sends OTP to staff registered phone")
    public ResponseEntity<ApiResponse<Map<String, Object>>> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request) {
        Map<String, Object> result = authService.requestPasswordReset(request.getEmail());
        return ResponseEntity.ok(ApiResponse.success(
                (String) result.get("message"),
                result));
    }

    @PostMapping("/verify-reset-otp")
    @Operation(summary = "Verify OTP for password reset; returns verification token")
    public ResponseEntity<ApiResponse<Map<String, Object>>> verifyResetOtp(
            @Valid @RequestBody VerifyResetOtpRequest request) {
        Map<String, Object> result = authService.verifyResetOtp(request.getEmail(), request.getOtp());
        return ResponseEntity.ok(ApiResponse.success(
                (String) result.get("message"),
                result));
    }

    @PostMapping("/reset-password")
    @Operation(summary = "Set new password after OTP verification")
    public ResponseEntity<ApiResponse<Map<String, Object>>> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request) {
        Map<String, Object> result = authService.resetPassword(
                request.getEmail(),
                request.getVerificationToken(),
                request.getNewPassword());
        return ResponseEntity.ok(ApiResponse.success(
                (String) result.get("message"),
                result));
    }
}
