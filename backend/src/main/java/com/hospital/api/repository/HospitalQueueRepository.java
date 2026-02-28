package com.hospital.api.repository;

import com.hospital.api.entity.HospitalQueue;
import com.hospital.api.enums.QueueStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface HospitalQueueRepository extends JpaRepository<HospitalQueue, UUID> {

    @Query("SELECT hq FROM HospitalQueue hq " +
           "LEFT JOIN FETCH hq.patient p " +
           "LEFT JOIN FETCH p.user " +
           "LEFT JOIN FETCH hq.doctor d " +
           "LEFT JOIN FETCH d.department " +
           "LEFT JOIN FETCH hq.department " +
           "LEFT JOIN FETCH hq.chiefComplaint " +
           "LEFT JOIN FETCH hq.appointment " +
           "WHERE hq.doctor.id = :doctorId AND hq.queueDate = :date " +
           "ORDER BY hq.priority DESC, hq.queueNumber")
    List<HospitalQueue> findByDoctorIdAndDate(@Param("doctorId") UUID doctorId, @Param("date") LocalDate date);

    @Query("SELECT hq FROM HospitalQueue hq " +
           "LEFT JOIN FETCH hq.patient p " +
           "LEFT JOIN FETCH p.user " +
           "LEFT JOIN FETCH hq.doctor d " +
           "LEFT JOIN FETCH d.department " +
           "LEFT JOIN FETCH hq.department " +
           "LEFT JOIN FETCH hq.chiefComplaint " +
           "LEFT JOIN FETCH hq.appointment " +
           "WHERE hq.doctor.id = :doctorId AND hq.queueDate = :date AND hq.status = :status " +
           "ORDER BY hq.priority DESC, hq.queueNumber")
    List<HospitalQueue> findByDoctorIdAndDateAndStatus(
            @Param("doctorId") UUID doctorId,
            @Param("date") LocalDate date,
            @Param("status") QueueStatus status);

    @Query("SELECT hq FROM HospitalQueue hq " +
           "LEFT JOIN FETCH hq.patient p " +
           "LEFT JOIN FETCH p.user " +
           "LEFT JOIN FETCH hq.doctor d " +
           "LEFT JOIN FETCH d.department " +
           "LEFT JOIN FETCH hq.department " +
           "LEFT JOIN FETCH hq.chiefComplaint " +
           "LEFT JOIN FETCH hq.appointment " +
           "WHERE hq.department.id = :departmentId AND hq.queueDate = :date " +
           "ORDER BY hq.priority DESC, hq.queueNumber")
    List<HospitalQueue> findByDepartmentIdAndDate(@Param("departmentId") UUID departmentId, @Param("date") LocalDate date);

    @Query("SELECT hq FROM HospitalQueue hq " +
           "LEFT JOIN FETCH hq.patient p " +
           "LEFT JOIN FETCH p.user " +
           "LEFT JOIN FETCH hq.doctor d " +
           "LEFT JOIN FETCH d.department " +
           "LEFT JOIN FETCH hq.department " +
           "LEFT JOIN FETCH hq.chiefComplaint " +
           "LEFT JOIN FETCH hq.appointment " +
           "WHERE hq.patient.id = :patientId AND hq.queueDate = :date " +
           "ORDER BY hq.queueNumber")
    List<HospitalQueue> findAllByPatientIdAndDate(@Param("patientId") UUID patientId, @Param("date") LocalDate date);

    /** Minimal fetch to avoid Hibernate Illegal pop() with multiple rows + many JOIN FETCH. Use when only queue entity/status is needed. */
    @Query("SELECT hq FROM HospitalQueue hq WHERE hq.patient.id = :patientId AND hq.queueDate = :date ORDER BY hq.queueNumber")
    List<HospitalQueue> findAllByPatientIdAndDateMinimal(@Param("patientId") UUID patientId, @Param("date") LocalDate date);

    Optional<HospitalQueue> findByAppointmentId(UUID appointmentId);

    @Query("SELECT COALESCE(MAX(hq.queueNumber), 0) + 1 FROM HospitalQueue hq WHERE hq.doctor.id = :doctorId AND hq.queueDate = :date")
    Integer getNextQueueNumber(@Param("doctorId") UUID doctorId, @Param("date") LocalDate date);

    @Query("SELECT COALESCE(MAX(hq.queueNumber), 0) + 1 FROM HospitalQueue hq WHERE hq.department.id = :departmentId AND hq.queueDate = :date")
    Integer getNextQueueNumberByDepartment(@Param("departmentId") UUID departmentId, @Param("date") LocalDate date);

    @Query("SELECT hq FROM HospitalQueue hq " +
           "LEFT JOIN FETCH hq.patient p " +
           "LEFT JOIN FETCH p.user " +
           "LEFT JOIN FETCH hq.doctor d " +
           "LEFT JOIN FETCH d.department " +
           "LEFT JOIN FETCH hq.department " +
           "LEFT JOIN FETCH hq.chiefComplaint " +
           "LEFT JOIN FETCH hq.appointment " +
           "WHERE hq.doctor.id = :doctorId AND hq.queueDate = :date AND hq.status = 'WAITING' " +
           "ORDER BY hq.priority DESC, hq.queueNumber LIMIT 1")
    Optional<HospitalQueue> findNextInQueue(@Param("doctorId") UUID doctorId, @Param("date") LocalDate date);

    @Query("SELECT COUNT(hq) FROM HospitalQueue hq WHERE hq.doctor.id = :doctorId AND hq.queueDate = :date AND hq.status = 'WAITING'")
    long countWaitingByDoctorAndDate(@Param("doctorId") UUID doctorId, @Param("date") LocalDate date);

    @Query("SELECT COUNT(hq) FROM HospitalQueue hq WHERE hq.department.id = :departmentId AND hq.queueDate = :date AND hq.status = 'WAITING'")
    long countWaitingByDepartmentAndDate(@Param("departmentId") UUID departmentId, @Param("date") LocalDate date);

    @Query("SELECT hq FROM HospitalQueue hq " +
           "LEFT JOIN FETCH hq.patient p " +
           "LEFT JOIN FETCH p.user " +
           "LEFT JOIN FETCH hq.doctor d " +
           "LEFT JOIN FETCH d.department " +
           "LEFT JOIN FETCH hq.department " +
           "LEFT JOIN FETCH hq.chiefComplaint " +
           "LEFT JOIN FETCH hq.appointment " +
           "WHERE hq.queueDate = :date AND hq.status IN :statuses")
    List<HospitalQueue> findByDateAndStatuses(@Param("date") LocalDate date, @Param("statuses") List<QueueStatus> statuses);

    @Query("SELECT hq FROM HospitalQueue hq " +
           "LEFT JOIN FETCH hq.patient p " +
           "LEFT JOIN FETCH p.user " +
           "LEFT JOIN FETCH hq.doctor d " +
           "LEFT JOIN FETCH d.department " +
           "LEFT JOIN FETCH hq.department " +
           "LEFT JOIN FETCH hq.chiefComplaint " +
           "LEFT JOIN FETCH hq.appointment " +
           "WHERE hq.queueDate = :date " +
           "ORDER BY hq.department.name, hq.doctor.lastName, hq.queueNumber")
    List<HospitalQueue> findByQueueDate(@Param("date") LocalDate date);

    // Get all unique patient IDs from walk-in queue entries for a doctor
    @Query("SELECT DISTINCT hq.patient.id FROM HospitalQueue hq WHERE hq.doctor.id = :doctorId AND hq.isWalkIn = true")
    List<UUID> findDistinctWalkInPatientIdsByDoctorId(@Param("doctorId") UUID doctorId);

    @Query("SELECT DISTINCT hq.patient.id FROM HospitalQueue hq WHERE hq.department.id = :departmentId AND hq.isWalkIn = true")
    List<UUID> findDistinctWalkInPatientIdsByDepartmentId(@Param("departmentId") UUID departmentId);

    // Get walk-in queue entries (no appointment linked) for a doctor on a specific date
    @Query("SELECT hq FROM HospitalQueue hq " +
           "LEFT JOIN FETCH hq.patient p " +
           "LEFT JOIN FETCH p.user " +
           "LEFT JOIN FETCH hq.doctor d " +
           "LEFT JOIN FETCH d.department " +
           "LEFT JOIN FETCH hq.department " +
           "LEFT JOIN FETCH hq.chiefComplaint " +
           "WHERE hq.doctor.id = :doctorId AND hq.queueDate = :date AND hq.isWalkIn = true AND hq.appointment IS NULL " +
           "ORDER BY hq.queueNumber")
    List<HospitalQueue> findWalkInsByDoctorIdAndDate(@Param("doctorId") UUID doctorId, @Param("date") LocalDate date);

    @Query("SELECT hq FROM HospitalQueue hq " +
           "LEFT JOIN FETCH hq.patient p " +
           "LEFT JOIN FETCH hq.doctor d " +
           "LEFT JOIN FETCH d.department " +
           "LEFT JOIN FETCH hq.department " +
           "WHERE hq.department.id = :departmentId AND hq.queueDate = :date AND hq.status IN :statuses " +
           "ORDER BY hq.queueNumber ASC")
    List<HospitalQueue> findByDepartmentIdAndQueueDateAndStatusInOrderByQueueNumberAsc(
            @Param("departmentId") UUID departmentId,
            @Param("date") LocalDate date,
            @Param("statuses") List<QueueStatus> statuses);

    @Query("SELECT hq FROM HospitalQueue hq " +
           "LEFT JOIN FETCH hq.patient p " +
           "LEFT JOIN FETCH hq.doctor d " +
           "LEFT JOIN FETCH d.department " +
           "LEFT JOIN FETCH hq.department " +
           "WHERE hq.doctor.id = :doctorId AND hq.queueDate = :date AND hq.status IN :statuses " +
           "ORDER BY hq.queueNumber ASC")
    List<HospitalQueue> findByDoctorIdAndQueueDateAndStatusInOrderByQueueNumberAsc(
            @Param("doctorId") UUID doctorId,
            @Param("date") LocalDate date,
            @Param("statuses") List<QueueStatus> statuses);

    long countByQueueDate(LocalDate date);

    @Query("SELECT AVG(hq.actualWaitMinutes) FROM HospitalQueue hq WHERE hq.queueDate = :date AND hq.actualWaitMinutes IS NOT NULL")
    Double averageWaitTimeByDate(@Param("date") LocalDate date);

    @Query("SELECT DISTINCT hq.patient.id FROM HospitalQueue hq WHERE hq.chiefComplaint.id = :chiefComplaintId")
    List<UUID> findDistinctPatientIdsByChiefComplaintId(@Param("chiefComplaintId") UUID chiefComplaintId);
}