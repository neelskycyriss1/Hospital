package com.hospital.api.repository;

import com.hospital.api.entity.LabOrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface LabOrderItemRepository extends JpaRepository<LabOrderItem, UUID> {

    @Query("SELECT DISTINCT loi.labOrder.patient.id FROM LabOrderItem loi WHERE loi.labTestType.id = :labTestTypeId")
    List<UUID> findDistinctPatientIdsByLabTestTypeId(@Param("labTestTypeId") UUID labTestTypeId);
}
