package com.hospital.api.dto.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

/**
 * Request record for patient OTP-based login.
 * Used after OTP verification to authenticate existing patients.
 */
public record PatientOtpLoginRequest(
    @NotBlank(message = "Phone number is required")
    @Pattern(regexp = "^[6-9]\\d{9}$", message = "Please enter a valid 10-digit Indian mobile number starting with 6-9")
    String phoneNumber,
    
    @NotBlank(message = "Verification token is required")
    String verificationToken
) {
    /**
     * Compact canonical constructor for validation.
     */
    public PatientOtpLoginRequest {
        if (phoneNumber == null || phoneNumber.isBlank()) {
            throw new IllegalArgumentException("Phone number cannot be null or blank");
        }
        if (verificationToken == null || verificationToken.isBlank()) {
            throw new IllegalArgumentException("Verification token cannot be null or blank");
        }
        // Normalize phone number
        phoneNumber = phoneNumber.replaceAll("[^0-9]", "");
    }
}
