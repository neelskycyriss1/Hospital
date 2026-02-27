package com.hospital.api.repository;

import com.hospital.api.entity.Prescription;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface PrescriptionRepository extends JpaRepository<Prescription, UUID> {

    Optional<Prescription> findByPrescriptionNumber(String prescriptionNumber);

    @Query("SELECT p FROM Prescription p WHERE p.patient.id = :patientId AND p.deletedAt IS NULL ORDER BY p.prescriptionDate DESC")
    Page<Prescription> findByPatientId(@Param("patientId") UUID patientId, Pageable pageable);

    @Query("SELECT p FROM Prescription p WHERE p.patient.id = :patientId AND p.deletedAt IS NULL ORDER BY p.prescriptionDate DESC")
    List<Prescription> findAllByPatientId(@Param("patientId") UUID patientId);

    @Query("SELECT p FROM Prescription p WHERE p.doctor.id = :doctorId AND p.deletedAt IS NULL ORDER BY p.prescriptionDate DESC")
    Page<Prescription> findByDoctorId(@Param("doctorId") UUID doctorId, Pageable pageable);

    @Query("SELECT p FROM Prescription p WHERE p.appointment.id = :appointmentId AND p.deletedAt IS NULL")
    Optional<Prescription> findByAppointmentId(@Param("appointmentId") UUID appointmentId);

    @Query("SELECT p FROM Prescription p WHERE p.doctor.id = :doctorId AND p.prescriptionDate = :date AND p.deletedAt IS NULL")
    List<Prescription> findByDoctorIdAndDate(@Param("doctorId") UUID doctorId, @Param("date") LocalDate date);

    @Query("SELECT COUNT(p) FROM Prescription p WHERE p.patient.id = :patientId AND p.deletedAt IS NULL")
    long countByPatientId(@Param("patientId") UUID patientId);

    @Query("SELECT p FROM Prescription p WHERE p.patient.id = :patientId AND p.status = 'ACTIVE' AND p.deletedAt IS NULL ORDER BY p.prescriptionDate DESC")
    List<Prescription> findActiveByPatientId(@Param("patientId") UUID patientId);
}
