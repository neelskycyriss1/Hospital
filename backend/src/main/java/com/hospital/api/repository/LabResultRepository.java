package com.hospital.api.repository;

import com.hospital.api.entity.LabResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface LabResultRepository extends JpaRepository<LabResult, UUID> {

    Optional<LabResult> findByLabOrderItemId(UUID labOrderItemId);

    @Query("SELECT lr FROM LabResult lr WHERE lr.labOrderItem.labOrder.id = :labOrderId")
    List<LabResult> findByLabOrderId(@Param("labOrderId") UUID labOrderId);

    @Query("SELECT lr FROM LabResult lr WHERE lr.labOrderItem.labOrder.patient.id = :patientId ORDER BY lr.createdAt DESC")
    List<LabResult> findByPatientId(@Param("patientId") UUID patientId);

    @Query("SELECT lr FROM LabResult lr WHERE lr.isAbnormal = true AND lr.labOrderItem.labOrder.patient.id = :patientId ORDER BY lr.createdAt DESC")
    List<LabResult> findAbnormalByPatientId(@Param("patientId") UUID patientId);

    @Query("SELECT lr FROM LabResult lr WHERE lr.labTechnician.id = :technicianId ORDER BY lr.createdAt DESC")
    List<LabResult> findByTechnicianId(@Param("technicianId") UUID technicianId);
}
