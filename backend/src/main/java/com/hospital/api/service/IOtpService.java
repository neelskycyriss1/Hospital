package com.hospital.api.service;

import com.hospital.api.dto.otp.OtpResponse;
import com.hospital.api.dto.otp.SendOtpRequest;
import com.hospital.api.dto.otp.VerifyOtpRequest;

/**
 * Service interface for OTP operations.
 * Handles sending and verifying OTPs for phone verification during patient registration.
 */
public interface IOtpService {

    /**
     * Sends an OTP to the specified phone number.
     * @param request contains the phone number to send OTP to
     * @return OtpResponse with success status and expiry information
     */
    OtpResponse sendOtp(SendOtpRequest request);

    /**
     * Verifies the OTP entered by the user.
     * @param request contains phone number and OTP code
     * @return OtpResponse with verification token on success
     */
    OtpResponse verifyOtp(VerifyOtpRequest request);

    /**
     * Checks if a phone number has been verified recently.
     * @param phoneNumber the phone number to check
     * @return true if phone has been verified within the validity period
     */
    boolean isPhoneVerified(String phoneNumber);

    /**
     * Validates a verification token against a phone number.
     * @param token the verification token
     * @param phoneNumber the phone number to validate against
     * @return true if token is valid and not expired
     */
    boolean validateVerificationToken(String token, String phoneNumber);

    /**
     * Cleans up expired OTP records from the database.
     */
    void cleanupExpiredOtps();
}
