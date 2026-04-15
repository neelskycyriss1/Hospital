package com.hospital.api.repository;

import com.hospital.api.entity.PatientAttachment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface PatientAttachmentRepository extends JpaRepository<PatientAttachment, UUID> {

    @Query("SELECT pa FROM PatientAttachment pa WHERE pa.patient.id = :patientId AND pa.deletedAt IS NULL ORDER BY pa.createdAt DESC")
    Page<PatientAttachment> findByPatientId(@Param("patientId") UUID patientId, Pageable pageable);

    @Query("SELECT pa FROM PatientAttachment pa WHERE pa.patient.id = :patientId AND pa.deletedAt IS NULL ORDER BY pa.createdAt DESC")
    List<PatientAttachment> findAllByPatientId(@Param("patientId") UUID patientId);

    @Query("SELECT pa FROM PatientAttachment pa LEFT JOIN FETCH pa.uploadedByDoctor LEFT JOIN FETCH pa.uploadedByLabTech WHERE pa.patient.id = :patientId AND pa.attachmentType = :type AND pa.deletedAt IS NULL ORDER BY pa.createdAt DESC")
    List<PatientAttachment> findByPatientIdAndType(@Param("patientId") UUID patientId, @Param("type") String type);

    @Query("SELECT pa FROM PatientAttachment pa WHERE pa.appointment.id = :appointmentId AND pa.deletedAt IS NULL")
    List<PatientAttachment> findByAppointmentId(@Param("appointmentId") UUID appointmentId);

    @Query("SELECT pa FROM PatientAttachment pa LEFT JOIN FETCH pa.patient LEFT JOIN FETCH pa.uploadedByLabTech WHERE pa.labOrder.id = :labOrderId AND pa.deletedAt IS NULL")
    List<PatientAttachment> findByLabOrderId(@Param("labOrderId") UUID labOrderId);

    @Query("SELECT COUNT(pa) FROM PatientAttachment pa WHERE pa.patient.id = :patientId AND pa.deletedAt IS NULL")
    long countByPatientId(@Param("patientId") UUID patientId);

    @Query("SELECT pa FROM PatientAttachment pa WHERE pa.uploadedByDoctor.id = :doctorId AND pa.deletedAt IS NULL ORDER BY pa.createdAt DESC")
    Page<PatientAttachment> findByUploadedByDoctorId(@Param("doctorId") UUID doctorId, Pageable pageable);

    @Query("SELECT DISTINCT pa.patient.id FROM PatientAttachment pa WHERE pa.attachmentType = :attachmentType AND pa.deletedAt IS NULL")
    List<UUID> findDistinctPatientIdsByAttachmentType(@Param("attachmentType") String attachmentType);
}
