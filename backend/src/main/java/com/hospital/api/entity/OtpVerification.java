package com.hospital.api.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.time.Instant;

/**
 * Entity for storing OTP verification records for phone verification during patient registration.
 */
@Entity
@Table(name = "otp_verifications", indexes = {
    @Index(name = "idx_otp_phone_number", columnList = "phone_number"),
    @Index(name = "idx_otp_expires_at", columnList = "expires_at"),
    @Index(name = "idx_otp_verified", columnList = "verified")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OtpVerification extends BaseEntity {

    @NotBlank(message = "Phone number is required")
    @Size(min = 10, max = 20, message = "Phone number must be between 10 and 20 characters")
    @Column(name = "phone_number", nullable = false, length = 20)
    private String phoneNumber;

    @NotBlank(message = "OTP code is required")
    @Size(min = 6, max = 6, message = "OTP must be exactly 6 digits")
    @Column(name = "otp_code", nullable = false, length = 6)
    private String otpCode;

    @NotNull(message = "Expiry time is required")
    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    @Column(name = "verified", nullable = false)
    @Builder.Default
    private Boolean verified = false;

    @Column(name = "verified_at")
    private Instant verifiedAt;

    @Column(name = "attempts", nullable = false)
    @Builder.Default
    private Integer attempts = 0;

    private static final int MAX_ATTEMPTS = 5;

    /**
     * Checks if the OTP has expired.
     * @return true if current time is after expiry time
     */
    public boolean isExpired() {
        return Instant.now().isAfter(expiresAt);
    }

    /**
     * Checks if maximum verification attempts have been reached.
     * @return true if attempts >= MAX_ATTEMPTS
     */
    public boolean isMaxAttemptsReached() {
        return attempts >= MAX_ATTEMPTS;
    }

    /**
     * Increments the attempt counter.
     */
    public void incrementAttempts() {
        this.attempts++;
    }

    /**
     * Marks the OTP as verified.
     */
    public void markAsVerified() {
        this.verified = true;
        this.verifiedAt = Instant.now();
    }
}
