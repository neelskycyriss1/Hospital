package com.hospital.api.repository;

import com.hospital.api.entity.Doctor;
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
public interface DoctorRepository extends JpaRepository<Doctor, UUID> {

    Optional<Doctor> findByUserId(UUID userId);

    Optional<Doctor> findByLicenseNumber(String licenseNumber);

    @Query("SELECT d FROM Doctor d WHERE d.deletedAt IS NULL AND d.isAvailable = true")
    List<Doctor> findAllAvailable();

    @Query("SELECT d FROM Doctor d WHERE d.deletedAt IS NULL")
    Page<Doctor> findAllActive(Pageable pageable);

    @Query("SELECT d FROM Doctor d WHERE d.deletedAt IS NULL AND d.department.id = :departmentId")
    List<Doctor> findByDepartmentId(@Param("departmentId") UUID departmentId);

    @Query("SELECT d FROM Doctor d JOIN FETCH d.department WHERE d.deletedAt IS NULL AND d.department.id = :departmentId AND d.isAvailable = true")
    List<Doctor> findAvailableByDepartmentId(@Param("departmentId") UUID departmentId);

    @Query("SELECT d FROM Doctor d JOIN FETCH d.department WHERE d.id = :id AND d.deletedAt IS NULL")
    Optional<Doctor> findByIdWithDepartment(@Param("id") UUID id);

    @Query("SELECT d FROM Doctor d WHERE d.deletedAt IS NULL AND " +
           "LOWER(d.specialization) LIKE LOWER(CONCAT('%', :specialization, '%'))")
    List<Doctor> findBySpecialization(@Param("specialization") String specialization);

    @Query("SELECT d FROM Doctor d WHERE d.deletedAt IS NULL AND " +
           "(LOWER(d.firstName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(d.lastName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(d.specialization) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Doctor> searchDoctors(@Param("search") String search, Pageable pageable);

    @Query("SELECT COUNT(d) FROM Doctor d WHERE d.deletedAt IS NULL AND d.isAvailable = true")
    long countAvailable();

    @Query("SELECT COUNT(d) FROM Doctor d WHERE d.deletedAt IS NULL")
    Long countActive();

    @Query("SELECT COUNT(d) FROM Doctor d WHERE d.deletedAt IS NULL AND d.department.id = :departmentId")
    Long countByDepartmentId(@Param("departmentId") UUID departmentId);
}