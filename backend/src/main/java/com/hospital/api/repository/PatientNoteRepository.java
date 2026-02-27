package com.hospital.api.repository;

import com.hospital.api.entity.PatientNote;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface PatientNoteRepository extends JpaRepository<PatientNote, UUID> {

    @Query("SELECT pn FROM PatientNote pn WHERE pn.patient.id = :patientId AND pn.deletedAt IS NULL ORDER BY pn.createdAt DESC")
    Page<PatientNote> findByPatientId(@Param("patientId") UUID patientId, Pageable pageable);

    @Query("SELECT pn FROM PatientNote pn WHERE pn.patient.id = :patientId AND pn.deletedAt IS NULL ORDER BY pn.createdAt DESC")
    List<PatientNote> findAllByPatientId(@Param("patientId") UUID patientId);

    @Query("SELECT pn FROM PatientNote pn WHERE pn.doctor.id = :doctorId AND pn.deletedAt IS NULL ORDER BY pn.createdAt DESC")
    Page<PatientNote> findByDoctorId(@Param("doctorId") UUID doctorId, Pageable pageable);

    @Query("SELECT pn FROM PatientNote pn WHERE pn.appointment.id = :appointmentId AND pn.deletedAt IS NULL")
    List<PatientNote> findByAppointmentId(@Param("appointmentId") UUID appointmentId);

    @Query("SELECT pn FROM PatientNote pn WHERE pn.patient.id = :patientId AND pn.noteType = :noteType AND pn.deletedAt IS NULL ORDER BY pn.createdAt DESC")
    List<PatientNote> findByPatientIdAndNoteType(@Param("patientId") UUID patientId, @Param("noteType") String noteType);

    @Query("SELECT COUNT(pn) FROM PatientNote pn WHERE pn.patient.id = :patientId AND pn.deletedAt IS NULL")
    long countByPatientId(@Param("patientId") UUID patientId);
}
