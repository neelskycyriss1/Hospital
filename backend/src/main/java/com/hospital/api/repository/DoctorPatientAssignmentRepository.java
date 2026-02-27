package com.hospital.api.repository;

import com.hospital.api.entity.DoctorPatientAssignment;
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
public interface DoctorPatientAssignmentRepository extends JpaRepository<DoctorPatientAssignment, UUID> {

    @Query("SELECT dpa FROM DoctorPatientAssignment dpa WHERE dpa.doctor.id = :doctorId AND dpa.isActive = true ORDER BY dpa.lastVisitDate DESC NULLS LAST")
    Page<DoctorPatientAssignment> findActiveByDoctorId(@Param("doctorId") UUID doctorId, Pageable pageable);

    @Query("SELECT dpa FROM DoctorPatientAssignment dpa WHERE dpa.doctor.id = :doctorId AND dpa.isActive = true ORDER BY dpa.lastVisitDate DESC NULLS LAST")
    List<DoctorPatientAssignment> findAllActiveByDoctorId(@Param("doctorId") UUID doctorId);

    @Query("SELECT dpa FROM DoctorPatientAssignment dpa WHERE dpa.doctor.department.id = :departmentId AND dpa.isActive = true")
    List<DoctorPatientAssignment> findAllActiveByDepartmentId(@Param("departmentId") UUID departmentId);

    @Query("SELECT dpa FROM DoctorPatientAssignment dpa WHERE dpa.patient.id = :patientId AND dpa.isActive = true")
    List<DoctorPatientAssignment> findActiveByPatientId(@Param("patientId") UUID patientId);

    @Query("SELECT dpa FROM DoctorPatientAssignment dpa WHERE dpa.doctor.id = :doctorId AND dpa.patient.id = :patientId")
    Optional<DoctorPatientAssignment> findByDoctorIdAndPatientId(@Param("doctorId") UUID doctorId, @Param("patientId") UUID patientId);

    @Query("SELECT COUNT(dpa) FROM DoctorPatientAssignment dpa WHERE dpa.doctor.id = :doctorId AND dpa.isActive = true")
    long countActiveByDoctorId(@Param("doctorId") UUID doctorId);

    @Query("SELECT dpa FROM DoctorPatientAssignment dpa " +
           "WHERE dpa.doctor.id = :doctorId AND dpa.isActive = true " +
           "AND (LOWER(dpa.patient.firstName) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(dpa.patient.lastName) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(dpa.patient.medicalRecordNumber) LIKE LOWER(CONCAT('%', :search, '%'))) " +
           "ORDER BY dpa.lastVisitDate DESC NULLS LAST")
    Page<DoctorPatientAssignment> searchPatientsByDoctorId(@Param("doctorId") UUID doctorId, 
                                                           @Param("search") String search, 
                                                           Pageable pageable);

    boolean existsByDoctorIdAndPatientId(UUID doctorId, UUID patientId);
}
