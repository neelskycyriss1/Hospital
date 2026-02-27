package com.hospital.api.repository;

import com.hospital.api.entity.InvoiceLine;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface InvoiceLineRepository extends JpaRepository<InvoiceLine, UUID> {

    @Query("SELECT il FROM InvoiceLine il WHERE il.invoice.id = :invoiceId ORDER BY il.createdAt")
    List<InvoiceLine> findByInvoiceId(@Param("invoiceId") UUID invoiceId);
}
