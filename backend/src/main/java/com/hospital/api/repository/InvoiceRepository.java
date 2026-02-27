package com.hospital.api.repository;

import com.hospital.api.entity.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, UUID> {

    Optional<Invoice> findByInvoiceNumber(String invoiceNumber);

    @Query("SELECT i FROM Invoice i WHERE i.patient.id = :patientId ORDER BY i.invoiceDate DESC")
    List<Invoice> findByPatientId(@Param("patientId") UUID patientId);

    @Query("SELECT i FROM Invoice i WHERE i.appointment.id = :appointmentId")
    List<Invoice> findByAppointmentId(@Param("appointmentId") UUID appointmentId);

    @Query("SELECT i FROM Invoice i WHERE i.status = :status ORDER BY i.invoiceDate DESC")
    List<Invoice> findByStatus(@Param("status") String status);

    @Query("SELECT COUNT(i) FROM Invoice i WHERE i.invoiceNumber LIKE :prefix%")
    long countByInvoiceNumberPrefix(@Param("prefix") String prefix);

    @Query("SELECT COALESCE(SUM(i.outstandingAmount), 0) FROM Invoice i WHERE i.outstandingAmount > 0")
    BigDecimal sumOutstandingAmount();
}
