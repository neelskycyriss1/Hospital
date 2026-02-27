package com.hospital.api.repository;

import com.hospital.api.entity.PaymentReminder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface PaymentReminderRepository extends JpaRepository<PaymentReminder, UUID> {

    @Query("SELECT pr FROM PaymentReminder pr WHERE pr.patient.id = :patientId ORDER BY pr.sentAt DESC")
    List<PaymentReminder> findByPatientId(@Param("patientId") UUID patientId);

    @Query("SELECT MAX(pr.sentAt) FROM PaymentReminder pr WHERE pr.patient.id = :patientId")
    java.time.Instant findLastReminderSentAt(@Param("patientId") UUID patientId);
}
