package com.hospital.api.dto.otp;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Request record for verifying an OTP code.
 * Uses compact canonical constructor for validation.
 */
public record VerifyOtpRequest(
    @NotBlank(message = "Phone number is required")
    @Pattern(regexp = "^[6-9]\\d{9}$", message = "Please enter a valid 10-digit Indian mobile number starting with 6-9")
    String phoneNumber,
    
    @NotBlank(message = "OTP is required")
    @Size(min = 6, max = 6, message = "OTP must be exactly 6 digits")
    @Pattern(regexp = "^\\d{6}$", message = "OTP must contain only digits")
    String otp
) {
    /**
     * Compact canonical constructor for validation.
     */
    public VerifyOtpRequest {
        if (phoneNumber == null || phoneNumber.isBlank()) {
            throw new IllegalArgumentException("Phone number cannot be null or blank");
        }
        if (otp == null || otp.isBlank()) {
            throw new IllegalArgumentException("OTP cannot be null or blank");
        }
        // Normalize phone number
        phoneNumber = phoneNumber.replaceAll("[^0-9]", "");
    }
}
