package com.hospital.api.repository;

import com.hospital.api.entity.DischargeSummary;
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
public interface DischargeSummaryRepository extends JpaRepository<DischargeSummary, UUID> {

    Optional<DischargeSummary> findBySummaryNumber(String summaryNumber);

    @Query("SELECT ds FROM DischargeSummary ds WHERE ds.patient.id = :patientId AND ds.deletedAt IS NULL ORDER BY ds.dischargeDate DESC")
    Page<DischargeSummary> findByPatientId(@Param("patientId") UUID patientId, Pageable pageable);

    @Query("SELECT ds FROM DischargeSummary ds WHERE ds.patient.id = :patientId AND ds.deletedAt IS NULL ORDER BY ds.dischargeDate DESC")
    List<DischargeSummary> findAllByPatientId(@Param("patientId") UUID patientId);

    @Query("SELECT ds FROM DischargeSummary ds WHERE ds.doctor.id = :doctorId AND ds.deletedAt IS NULL ORDER BY ds.dischargeDate DESC")
    Page<DischargeSummary> findByDoctorId(@Param("doctorId") UUID doctorId, Pageable pageable);

    @Query("SELECT ds FROM DischargeSummary ds WHERE ds.appointment.id = :appointmentId AND ds.deletedAt IS NULL")
    Optional<DischargeSummary> findByAppointmentId(@Param("appointmentId") UUID appointmentId);

    @Query("SELECT ds FROM DischargeSummary ds WHERE ds.isFinalized = false AND ds.deletedAt IS NULL ORDER BY ds.createdAt DESC")
    List<DischargeSummary> findPendingFinalization();
}
