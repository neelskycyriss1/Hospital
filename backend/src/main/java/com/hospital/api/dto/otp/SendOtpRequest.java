package com.hospital.api.dto.otp;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

/**
 * Request record for sending OTP to a phone number.
 * Uses compact canonical constructor for validation.
 */
public record SendOtpRequest(
    @NotBlank(message = "Phone number is required")
    @Pattern(regexp = "^[6-9]\\d{9}$", message = "Please enter a valid 10-digit Indian mobile number starting with 6-9")
    String phoneNumber
) {
    /**
     * Compact canonical constructor for validation.
     */
    public SendOtpRequest {
        if (phoneNumber == null || phoneNumber.isBlank()) {
            throw new IllegalArgumentException("Phone number cannot be null or blank");
        }
        // Normalize phone number by removing non-digits
        phoneNumber = phoneNumber.replaceAll("[^0-9]", "");
    }
}
