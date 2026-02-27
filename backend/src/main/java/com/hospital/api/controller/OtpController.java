package com.hospital.api.controller;

import com.hospital.api.dto.common.ApiResponse;
import com.hospital.api.dto.otp.OtpResponse;
import com.hospital.api.dto.otp.SendOtpRequest;
import com.hospital.api.dto.otp.VerifyOtpRequest;
import com.hospital.api.service.IOtpService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * REST Controller for OTP verification operations.
 * Handles sending and verifying OTPs for patient phone verification before registration.
 */
@RestController
@RequestMapping("/otp")
@Tag(name = "OTP", description = "OTP verification for patient registration")
@Slf4j
public class OtpController {

    @Autowired
    private IOtpService otpService;

    /**
     * Send OTP to phone number for verification.
     * @param request contains the phone number to send OTP to
     * @return ApiResponse with OTP send status
     */
    @PostMapping("/send")
    @Operation(summary = "Send OTP to phone number for verification")
    public ResponseEntity<ApiResponse<OtpResponse>> sendOtp(@Valid @RequestBody SendOtpRequest request) {
        try {
            log.debug("Received OTP send request for phone: {}", maskPhone(request.phoneNumber()));
            OtpResponse response = otpService.sendOtp(request);
            return ResponseEntity.ok(ApiResponse.success(response.message(), response));
        } catch (Exception e) {
            log.error("Error sending OTP: {}", e.getMessage());
            throw e; // Let GlobalExceptionHandler handle it
        }
    }

    /**
     * Verify OTP code entered by user.
     * @param request contains phone number and OTP code
     * @return ApiResponse with verification status and token
     */
    @PostMapping("/verify")
    @Operation(summary = "Verify OTP code")
    public ResponseEntity<ApiResponse<OtpResponse>> verifyOtp(@Valid @RequestBody VerifyOtpRequest request) {
        try {
            log.debug("Received OTP verify request for phone: {}", maskPhone(request.phoneNumber()));
            OtpResponse response = otpService.verifyOtp(request);
            return ResponseEntity.ok(ApiResponse.success(response.message(), response));
        } catch (Exception e) {
            log.error("Error verifying OTP: {}", e.getMessage());
            throw e; // Let GlobalExceptionHandler handle it
        }
    }

    /**
     * Check if phone number has been verified recently.
     * @param phoneNumber the phone number to check
     * @return ApiResponse with verification status
     */
    @GetMapping("/check/{phoneNumber}")
    @Operation(summary = "Check if phone number has been verified recently")
    public ResponseEntity<ApiResponse<Boolean>> checkVerification(@PathVariable String phoneNumber) {
        try {
            log.debug("Checking verification status for phone: {}", maskPhone(phoneNumber));
            boolean isVerified = otpService.isPhoneVerified(phoneNumber);
            String message = isVerified ? "Phone is verified" : "Phone is not verified";
            return ResponseEntity.ok(ApiResponse.success(message, isVerified));
        } catch (Exception e) {
            log.error("Error checking verification status: {}", e.getMessage());
            throw e; // Let GlobalExceptionHandler handle it
        }
    }

    /**
     * Masks phone number for logging (shows only last 4 digits).
     */
    private String maskPhone(String phone) {
        if (phone == null || phone.length() < 4) {
            return "****";
        }
        return "******" + phone.substring(phone.length() - 4);
    }
}
