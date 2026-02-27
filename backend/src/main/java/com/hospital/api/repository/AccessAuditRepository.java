package com.hospital.api.repository;

import com.hospital.api.entity.AccessAuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Repository
public interface AccessAuditRepository extends JpaRepository<AccessAuditLog, UUID> {

    List<AccessAuditLog> findByPatientIdOrderByCreatedAtDesc(UUID patientId);

    List<AccessAuditLog> findByUserIdOrderByCreatedAtDesc(UUID userId);

    List<AccessAuditLog> findByPatientIdAndAction(UUID patientId, String action);

    List<AccessAuditLog> findByCreatedAtBetween(Instant start, Instant end);
}
