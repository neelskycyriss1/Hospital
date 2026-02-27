package com.hospital.api.repository;

import com.hospital.api.entity.DoctorAvailability;
import com.hospital.api.enums.DayOfWeek;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface DoctorAvailabilityRepository extends JpaRepository<DoctorAvailability, UUID> {

    @Query("SELECT da FROM DoctorAvailability da WHERE da.doctor.id = :doctorId AND da.isActive = true ORDER BY da.dayOfWeek, da.startTime")
    List<DoctorAvailability> findActiveByDoctorId(@Param("doctorId") UUID doctorId);

    @Query("SELECT da FROM DoctorAvailability da WHERE da.doctor.id = :doctorId AND da.dayOfWeek = :dayOfWeek AND da.isActive = true ORDER BY da.startTime")
    List<DoctorAvailability> findActiveByDoctorIdAndDay(
            @Param("doctorId") UUID doctorId,
            @Param("dayOfWeek") DayOfWeek dayOfWeek);

    void deleteByDoctorId(UUID doctorId);
}
