package com.hospital.api.repository;

import com.hospital.api.entity.OtpVerification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

/**
 * Repository for OTP verification entity.
 * Uses JPQL for all query methods as per conventions.
 */
@Repository
public interface OtpVerificationRepository extends JpaRepository<OtpVerification, UUID> {

    /**
     * Finds the latest pending (unverified and not expired) OTP for a phone number.
     * @param phoneNumber the phone number to search for
     * @param now current timestamp to check expiry
     * @return Optional containing the latest pending OTP if found
     */
    @Query("SELECT o FROM OtpVerification o " +
           "WHERE o.phoneNumber = :phoneNumber " +
           "AND o.verified = false " +
           "AND o.expiresAt > :now " +
           "ORDER BY o.createdAt DESC " +
           "LIMIT 1")
    Optional<OtpVerification> findLatestPendingByPhoneNumber(
            @Param("phoneNumber") String phoneNumber, 
            @Param("now") Instant now
    );

    /**
     * Finds a verified OTP for a phone number that was verified after a given time.
     * Used to check if phone has been verified recently.
     * @param phoneNumber the phone number to search for
     * @param since the timestamp to check verification after
     * @return Optional containing the verified OTP if found
     */
    @Query("SELECT o FROM OtpVerification o " +
           "WHERE o.phoneNumber = :phoneNumber " +
           "AND o.verified = true " +
           "AND o.verifiedAt > :since " +
           "ORDER BY o.verifiedAt DESC " +
           "LIMIT 1")
    Optional<OtpVerification> findVerifiedSince(
            @Param("phoneNumber") String phoneNumber, 
            @Param("since") Instant since
    );

    /**
     * Deletes all expired OTP records.
     * Used for periodic cleanup of old OTPs.
     * @param now current timestamp to check expiry
     */
    @Modifying
    @Query("DELETE FROM OtpVerification o WHERE o.expiresAt < :now")
    void deleteExpired(@Param("now") Instant now);

    /**
     * Deletes all OTP records for a specific phone number.
     * Used when cleaning up after successful registration.
     * @param phoneNumber the phone number to delete OTPs for
     */
    @Modifying
    @Query("DELETE FROM OtpVerification o WHERE o.phoneNumber = :phoneNumber")
    void deleteByPhoneNumber(@Param("phoneNumber") String phoneNumber);

    /**
     * Counts pending OTPs for a phone number.
     * Used for rate limiting and monitoring.
     * @param phoneNumber the phone number to count OTPs for
     * @param since the timestamp to count from
     * @return count of pending OTPs
     */
    @Query("SELECT COUNT(o) FROM OtpVerification o " +
           "WHERE o.phoneNumber = :phoneNumber " +
           "AND o.createdAt > :since")
    long countRecentByPhoneNumber(
            @Param("phoneNumber") String phoneNumber, 
            @Param("since") Instant since
    );
}
