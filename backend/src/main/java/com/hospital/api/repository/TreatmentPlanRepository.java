package com.hospital.api.repository;

import com.hospital.api.entity.TreatmentPlan;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface TreatmentPlanRepository extends JpaRepository<TreatmentPlan, UUID> {

    @Query("SELECT tp FROM TreatmentPlan tp WHERE tp.patient.id = :patientId AND tp.deletedAt IS NULL ORDER BY tp.startDate DESC")
    Page<TreatmentPlan> findByPatientId(@Param("patientId") UUID patientId, Pageable pageable);

    @Query("SELECT tp FROM TreatmentPlan tp WHERE tp.patient.id = :patientId AND tp.deletedAt IS NULL ORDER BY tp.startDate DESC")
    List<TreatmentPlan> findAllByPatientId(@Param("patientId") UUID patientId);

    @Query("SELECT tp FROM TreatmentPlan tp WHERE tp.patient.id = :patientId AND tp.status = 'ACTIVE' AND tp.deletedAt IS NULL ORDER BY tp.startDate DESC")
    List<TreatmentPlan> findActiveByPatientId(@Param("patientId") UUID patientId);

    @Query("SELECT tp FROM TreatmentPlan tp WHERE tp.doctor.id = :doctorId AND tp.deletedAt IS NULL ORDER BY tp.startDate DESC")
    Page<TreatmentPlan> findByDoctorId(@Param("doctorId") UUID doctorId, Pageable pageable);

    @Query("SELECT tp FROM TreatmentPlan tp WHERE tp.doctor.id = :doctorId AND tp.status = 'ACTIVE' AND tp.deletedAt IS NULL ORDER BY tp.startDate DESC")
    List<TreatmentPlan> findActiveByDoctorId(@Param("doctorId") UUID doctorId);

    @Query("SELECT COUNT(tp) FROM TreatmentPlan tp WHERE tp.patient.id = :patientId AND tp.deletedAt IS NULL")
    long countByPatientId(@Param("patientId") UUID patientId);

        @Query("SELECT tp FROM TreatmentPlan tp " +
           "LEFT JOIN FETCH tp.patient p " +
           "LEFT JOIN FETCH p.user " +
           "LEFT JOIN FETCH tp.doctor d " +
           "LEFT JOIN FETCH d.department " +
           "LEFT JOIN FETCH tp.milestones " +
           "WHERE tp.status = 'ACTIVE' AND tp.deletedAt IS NULL ORDER BY tp.startDate DESC")
    List<TreatmentPlan> findAllActiveForAdmin();

    @Query("SELECT DISTINCT tp.patient.id FROM TreatmentPlan tp WHERE tp.status = 'ACTIVE' AND tp.deletedAt IS NULL")
    List<UUID> findDistinctPatientIdsWithActivePlans();

    @Query("SELECT DISTINCT tp.patient.id FROM TreatmentPlan tp WHERE tp.status = 'ACTIVE' AND tp.deletedAt IS NULL AND tp.planName = :planName")
    List<UUID> findDistinctPatientIdsByActivePlanName(@Param("planName") String planName);

    @Query("SELECT tp FROM TreatmentPlan tp LEFT JOIN FETCH tp.milestones WHERE tp.status = 'ACTIVE' AND tp.deletedAt IS NULL AND tp.planName = :planName")
    List<TreatmentPlan> findActivePlansWithMilestonesByPlanName(@Param("planName") String planName);
}
