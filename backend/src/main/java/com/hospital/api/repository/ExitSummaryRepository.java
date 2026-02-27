package com.hospital.api.repository;

import com.hospital.api.entity.ExitSummary;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ExitSummaryRepository extends JpaRepository<ExitSummary, UUID> {

    Optional<ExitSummary> findBySummaryNumber(String summaryNumber);

    @Query("SELECT es FROM ExitSummary es WHERE es.patient.id = :patientId AND es.deletedAt IS NULL ORDER BY es.consultationDate DESC")
    Page<ExitSummary> findByPatientId(@Param("patientId") UUID patientId, Pageable pageable);

    @Query("SELECT es FROM ExitSummary es WHERE es.patient.id = :patientId AND es.deletedAt IS NULL ORDER BY es.consultationDate DESC")
    List<ExitSummary> findAllByPatientId(@Param("patientId") UUID patientId);

    @Query("SELECT es FROM ExitSummary es WHERE es.doctor.id = :doctorId AND es.deletedAt IS NULL ORDER BY es.consultationDate DESC")
    Page<ExitSummary> findByDoctorId(@Param("doctorId") UUID doctorId, Pageable pageable);

    @Query("SELECT es FROM ExitSummary es WHERE es.appointment.id = :appointmentId AND es.deletedAt IS NULL")
    Optional<ExitSummary> findByAppointmentId(@Param("appointmentId") UUID appointmentId);
}
