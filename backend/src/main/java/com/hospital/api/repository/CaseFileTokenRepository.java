package com.hospital.api.repository;

import com.hospital.api.entity.CaseFileToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CaseFileTokenRepository extends JpaRepository<CaseFileToken, UUID> {

    Optional<CaseFileToken> findByToken(String token);

    @Query("SELECT t FROM CaseFileToken t WHERE t.token = :token AND t.isRevoked = false AND t.expiresAt > :now")
    Optional<CaseFileToken> findValidToken(String token, Instant now);

    @Modifying
    @Query("UPDATE CaseFileToken t SET t.isRevoked = true WHERE t.patient.id = :patientId AND t.isRevoked = false")
    int revokeAllPatientTokens(UUID patientId);

    @Modifying
    @Query("DELETE FROM CaseFileToken t WHERE t.expiresAt < :now")
    int deleteExpiredTokens(Instant now);
}
