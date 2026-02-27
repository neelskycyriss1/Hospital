package com.hospital.api.repository;

import com.hospital.api.entity.Appointment;
import com.hospital.api.enums.AppointmentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, UUID> {

    @Query("SELECT a FROM Appointment a WHERE a.patient.id = :patientId ORDER BY a.appointmentDate DESC, a.startTime DESC")
    Page<Appointment> findByPatientId(@Param("patientId") UUID patientId, Pageable pageable);

    @Query("SELECT a FROM Appointment a WHERE a.doctor.id = :doctorId ORDER BY a.appointmentDate DESC, a.startTime DESC")
    Page<Appointment> findByDoctorId(@Param("doctorId") UUID doctorId, Pageable pageable);

    @Query("SELECT a FROM Appointment a WHERE a.doctor.id = :doctorId AND a.appointmentDate = :date ORDER BY a.startTime")
    List<Appointment> findByDoctorIdAndDate(@Param("doctorId") UUID doctorId, @Param("date") LocalDate date);

    @Query("SELECT a FROM Appointment a WHERE a.patient.id = :patientId AND a.appointmentDate = :date")
    List<Appointment> findByPatientIdAndDate(@Param("patientId") UUID patientId, @Param("date") LocalDate date);

    @Query("SELECT a FROM Appointment a WHERE a.doctor.id = :doctorId AND a.appointmentDate = :date " +
           "AND a.status NOT IN ('CANCELLED', 'NO_SHOW') " +
           "AND ((a.startTime <= :startTime AND a.endTime > :startTime) " +
           "OR (a.startTime < :endTime AND a.endTime >= :endTime) " +
           "OR (a.startTime >= :startTime AND a.endTime <= :endTime))")
    List<Appointment> findConflictingAppointments(
            @Param("doctorId") UUID doctorId,
            @Param("date") LocalDate date,
            @Param("startTime") LocalTime startTime,
            @Param("endTime") LocalTime endTime);

    @Query("SELECT a FROM Appointment a WHERE a.appointmentDate = :date AND a.status = :status")
    List<Appointment> findByDateAndStatus(@Param("date") LocalDate date, @Param("status") AppointmentStatus status);

    @Query("SELECT a FROM Appointment a WHERE a.doctor.id = :doctorId AND a.appointmentDate = :date AND a.status = :status ORDER BY a.startTime")
    List<Appointment> findByDoctorIdAndDateAndStatus(
            @Param("doctorId") UUID doctorId,
            @Param("date") LocalDate date,
            @Param("status") AppointmentStatus status);

    @Query("SELECT COUNT(a) FROM Appointment a WHERE a.doctor.id = :doctorId AND a.appointmentDate = :date " +
           "AND a.status NOT IN ('CANCELLED', 'NO_SHOW')")
    long countByDoctorAndDate(@Param("doctorId") UUID doctorId, @Param("date") LocalDate date);

    @Query("SELECT a FROM Appointment a WHERE a.patient.id = :patientId AND a.status IN :statuses ORDER BY a.appointmentDate, a.startTime")
    List<Appointment> findUpcomingByPatientId(@Param("patientId") UUID patientId, @Param("statuses") List<AppointmentStatus> statuses);

    Optional<Appointment> findByTimeSlotId(UUID timeSlotId);

    @Query("SELECT COUNT(a) FROM Appointment a WHERE a.patient.id = :patientId")
    long countByPatientId(@Param("patientId") UUID patientId);

    @Query("SELECT DISTINCT a.patient.id FROM Appointment a WHERE a.doctor.id = :doctorId")
    List<UUID> findDistinctPatientIdsByDoctorId(@Param("doctorId") UUID doctorId);

    @Query("SELECT DISTINCT a.patient.id FROM Appointment a WHERE a.doctor.department.id = :departmentId")
    List<UUID> findDistinctPatientIdsByDepartmentId(@Param("departmentId") UUID departmentId);

    @Query("SELECT DISTINCT a.patient.id FROM Appointment a WHERE a.doctor.id = :doctorId " +
           "AND (LOWER(a.patient.firstName) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(a.patient.lastName) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(a.patient.medicalRecordNumber) LIKE LOWER(CONCAT('%', :search, '%')))")
    List<UUID> findDistinctPatientIdsByDoctorIdAndSearch(@Param("doctorId") UUID doctorId, @Param("search") String search);

    @Query("SELECT a FROM Appointment a WHERE a.patient.id = :patientId AND a.status = :status ORDER BY a.appointmentDate DESC, a.startTime DESC")
    Page<Appointment> findByPatientIdAndStatus(@Param("patientId") UUID patientId, @Param("status") AppointmentStatus status, Pageable pageable);

    @Query("SELECT a FROM Appointment a WHERE a.patient.id = :patientId AND a.status IN :statuses ORDER BY a.appointmentDate DESC, a.startTime DESC")
    Page<Appointment> findByPatientIdAndStatusIn(@Param("patientId") UUID patientId, @Param("statuses") List<AppointmentStatus> statuses, Pageable pageable);

    @Query("SELECT COUNT(a) FROM Appointment a WHERE a.appointmentDate = :date")
    Long countByDate(@Param("date") LocalDate date);

    @Query("SELECT COUNT(a) FROM Appointment a WHERE a.appointmentDate = :date AND a.status = :status")
    Long countByDateAndStatus(@Param("date") LocalDate date, @Param("status") AppointmentStatus status);

    @Query("SELECT COUNT(a) FROM Appointment a WHERE a.doctor.department.id = :departmentId AND a.appointmentDate = :date")
    Long countByDepartmentAndDate(@Param("departmentId") UUID departmentId, @Param("date") LocalDate date);

    @Query("SELECT COUNT(a) FROM Appointment a WHERE a.doctor.department.id = :departmentId AND a.appointmentDate BETWEEN :startDate AND :endDate")
    Long countByDepartmentAndDateRange(@Param("departmentId") UUID departmentId, @Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    @Query("SELECT a FROM Appointment a WHERE a.appointmentDate BETWEEN :startDate AND :endDate ORDER BY a.appointmentDate, a.startTime")
    List<Appointment> findByDateRange(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    @Query("SELECT COUNT(a) FROM Appointment a WHERE a.doctor.id = :doctorId AND a.appointmentDate BETWEEN :startDate AND :endDate")
    Long countByDoctorAndDateRange(@Param("doctorId") UUID doctorId, @Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    @Query("SELECT COUNT(a) FROM Appointment a WHERE a.doctor.id = :doctorId AND a.status = 'COMPLETED' AND a.appointmentDate BETWEEN :startDate AND :endDate")
    Long countCompletedByDoctorAndDateRange(@Param("doctorId") UUID doctorId, @Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    @Query("SELECT a FROM Appointment a JOIN FETCH a.patient p JOIN FETCH p.user JOIN FETCH a.doctor d JOIN FETCH d.department WHERE a.id = :id")
    Optional<Appointment> findByIdWithPatientUserAndDoctor(@Param("id") UUID id);

    boolean existsByPatientId(UUID patientId);

    boolean existsByPatientIdAndCreatedAtAfter(UUID patientId, Instant after);

    long countByCreatedAtBetween(Instant start, Instant end);
}
