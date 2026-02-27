package com.hospital.api.repository;

import com.hospital.api.entity.LabTechnician;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface LabTechnicianRepository extends JpaRepository<LabTechnician, UUID> {

    Optional<LabTechnician> findByUserId(UUID userId);

    Optional<LabTechnician> findByEmployeeId(String employeeId);

    @Query("SELECT lt FROM LabTechnician lt WHERE lt.deletedAt IS NULL AND lt.isAvailable = true")
    List<LabTechnician> findAllAvailable();

    @Query("SELECT lt FROM LabTechnician lt WHERE lt.deletedAt IS NULL")
    List<LabTechnician> findAllActive();

    @Query("SELECT COUNT(lt) FROM LabTechnician lt WHERE lt.deletedAt IS NULL")
    Long countActive();
}
