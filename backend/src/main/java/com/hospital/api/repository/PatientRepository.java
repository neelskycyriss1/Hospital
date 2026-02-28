package com.hospital.api.repository;

import com.hospital.api.entity.Patient;
import com.hospital.api.enums.Gender;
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
public interface PatientRepository extends JpaRepository<Patient, UUID> {

    Optional<Patient> findByUserId(UUID userId);

    Optional<Patient> findByMedicalRecordNumber(String mrn);

    @Query("SELECT p FROM Patient p WHERE p.deletedAt IS NULL")
    Page<Patient> findAllActive(Pageable pageable);

    @Query("SELECT p FROM Patient p JOIN FETCH p.user WHERE p.deletedAt IS NULL ORDER BY p.createdAt DESC")
    java.util.List<Patient> findAllActiveList();

    @Query("SELECT p FROM Patient p JOIN FETCH p.user WHERE p.id = :id")
    Optional<Patient> findByIdWithUser(@Param("id") UUID id);

    @Query("SELECT p FROM Patient p WHERE p.deletedAt IS NULL AND p.user.id = :userId")
    Optional<Patient> findActiveByUserId(@Param("userId") UUID userId);

    @Query("SELECT p FROM Patient p WHERE p.deletedAt IS NULL AND " +
           "(LOWER(p.firstName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(p.lastName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "p.medicalRecordNumber LIKE CONCAT('%', :search, '%') OR " +
           "p.user.phone LIKE CONCAT('%', :search, '%'))")
    Page<Patient> searchPatients(@Param("search") String search, Pageable pageable);

    @Query("SELECT COUNT(p) FROM Patient p WHERE p.deletedAt IS NULL")
    long countActive();

    @Query("SELECT COUNT(p) FROM Patient p WHERE p.deletedAt IS NULL AND p.createdAt BETWEEN :startDate AND :endDate")
    Long countByCreatedAtBetween(@Param("startDate") java.time.Instant startDate, @Param("endDate") java.time.Instant endDate);

    @Query("SELECT p.id FROM Patient p JOIN p.user u WHERE p.deletedAt IS NULL AND " +
           "(LOWER(p.firstName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(p.lastName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "p.medicalRecordNumber LIKE CONCAT('%', :search, '%') OR " +
           "u.phone LIKE CONCAT('%', :search, '%'))")
    List<UUID> findActivePatientIdsBySearch(@Param("search") String search);

    @Query("SELECT p.id FROM Patient p WHERE p.deletedAt IS NULL " +
           "AND (:gender IS NULL OR p.gender = :gender) " +
           "AND (:addressLike IS NULL OR :addressLike = '' OR LOWER(COALESCE(p.address, '')) LIKE LOWER(CONCAT('%', :addressLike, '%')) OR LOWER(COALESCE(p.city, '')) LIKE LOWER(CONCAT('%', :addressLike, '%')) OR LOWER(COALESCE(p.state, '')) LIKE LOWER(CONCAT('%', :addressLike, '%'))) " +
           "AND (:chronicLike IS NULL OR :chronicLike = '' OR LOWER(COALESCE(p.chronicConditions, '')) LIKE LOWER(CONCAT('%', :chronicLike, '%')) OR LOWER(COALESCE(p.allergies, '')) LIKE LOWER(CONCAT('%', :chronicLike, '%')))")
    List<UUID> findActivePatientIdsWithFilters(@Param("gender") Gender gender, @Param("addressLike") String addressLike, @Param("chronicLike") String chronicConditionsLike);

    @Query("SELECT p.id FROM Patient p WHERE p.deletedAt IS NULL")
    List<UUID> findAllActivePatientIds();
}