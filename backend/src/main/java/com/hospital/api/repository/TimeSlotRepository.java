package com.hospital.api.repository;

import com.hospital.api.entity.TimeSlot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface TimeSlotRepository extends JpaRepository<TimeSlot, UUID> {

    @Query("SELECT ts FROM TimeSlot ts WHERE ts.doctor.id = :doctorId AND ts.slotDate = :date ORDER BY ts.startTime")
    List<TimeSlot> findByDoctorIdAndDate(@Param("doctorId") UUID doctorId, @Param("date") LocalDate date);

    @Query("SELECT ts FROM TimeSlot ts WHERE ts.doctor.id = :doctorId AND ts.slotDate = :date " +
           "AND ts.isAvailable = true AND ts.isBlocked = false ORDER BY ts.startTime")
    List<TimeSlot> findAvailableByDoctorIdAndDate(@Param("doctorId") UUID doctorId, @Param("date") LocalDate date);

    @Query("SELECT ts FROM TimeSlot ts WHERE ts.doctor.id = :doctorId AND ts.slotDate BETWEEN :startDate AND :endDate " +
           "AND ts.isAvailable = true AND ts.isBlocked = false ORDER BY ts.slotDate, ts.startTime")
    List<TimeSlot> findAvailableByDoctorIdAndDateRange(
            @Param("doctorId") UUID doctorId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    @Query("SELECT ts FROM TimeSlot ts WHERE ts.doctor.id = :doctorId AND ts.slotDate = :date AND ts.startTime = :startTime")
    Optional<TimeSlot> findByDoctorIdAndDateAndStartTime(
            @Param("doctorId") UUID doctorId,
            @Param("date") LocalDate date,
            @Param("startTime") LocalTime startTime);

    @Query("SELECT COUNT(ts) FROM TimeSlot ts WHERE ts.doctor.id = :doctorId AND ts.slotDate = :date AND ts.isAvailable = true")
    long countAvailableByDoctorAndDate(@Param("doctorId") UUID doctorId, @Param("date") LocalDate date);

    void deleteByDoctorIdAndSlotDateBefore(UUID doctorId, LocalDate date);
}
