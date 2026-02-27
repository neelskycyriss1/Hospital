package com.hospital.api.repository;

import com.hospital.api.entity.PharmacyOrder;
import com.hospital.api.enums.PharmacyOrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface PharmacyOrderRepository extends JpaRepository<PharmacyOrder, UUID> {

    Optional<PharmacyOrder> findByOrderNumber(String orderNumber);

    @Query("SELECT po FROM PharmacyOrder po WHERE po.patient.id = :patientId ORDER BY po.createdAt DESC")
    List<PharmacyOrder> findByPatientId(@Param("patientId") UUID patientId);

    @Query("SELECT po FROM PharmacyOrder po WHERE po.status IN :statuses ORDER BY po.createdAt ASC")
    List<PharmacyOrder> findByStatusIn(@Param("statuses") List<PharmacyOrderStatus> statuses);

    @Query("SELECT COUNT(po) FROM PharmacyOrder po WHERE po.status = 'PENDING'")
    long countPending();
}
