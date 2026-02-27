package com.hospital.api.repository;

import com.hospital.api.entity.Payment;
import com.hospital.api.enums.PaymentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, UUID> {

    Optional<Payment> findByTransactionId(String transactionId);

    @Query("SELECT p FROM Payment p WHERE p.patient.id = :patientId ORDER BY p.createdAt DESC")
    Page<Payment> findByPatientId(@Param("patientId") UUID patientId, Pageable pageable);

    @Query("SELECT p FROM Payment p WHERE p.appointment.id = :appointmentId")
    List<Payment> findByAppointmentId(@Param("appointmentId") UUID appointmentId);

    @Query("SELECT p FROM Payment p WHERE p.labOrder.id = :labOrderId")
    List<Payment> findByLabOrderId(@Param("labOrderId") UUID labOrderId);

    @Query("SELECT p FROM Payment p WHERE p.status = :status ORDER BY p.createdAt DESC")
    List<Payment> findByStatus(@Param("status") PaymentStatus status);

    @Query("SELECT SUM(p.amount) FROM Payment p WHERE p.status = 'COMPLETED' AND p.paidAt BETWEEN :startDate AND :endDate")
    BigDecimal sumCompletedPaymentsBetween(@Param("startDate") Instant startDate, @Param("endDate") Instant endDate);

    @Query("SELECT COUNT(p) FROM Payment p WHERE p.status = 'COMPLETED' AND p.paidAt BETWEEN :startDate AND :endDate")
    long countCompletedPaymentsBetween(@Param("startDate") Instant startDate, @Param("endDate") Instant endDate);

    @Query("SELECT p FROM Payment p WHERE p.patient.id = :patientId AND p.status = 'PENDING'")
    List<Payment> findPendingByPatientId(@Param("patientId") UUID patientId);

    @Query("SELECT SUM(p.amount) FROM Payment p WHERE p.status = 'COMPLETED' AND p.appointment.doctor.department.id = :departmentId AND p.paidAt BETWEEN :startDate AND :endDate")
    BigDecimal sumByDepartmentAndDateRange(@Param("departmentId") UUID departmentId, @Param("startDate") Instant startDate, @Param("endDate") Instant endDate);

    @Query("SELECT p FROM Payment p WHERE p.paidAt BETWEEN :startDate AND :endDate ORDER BY p.paidAt DESC")
    List<Payment> findByDateRange(@Param("startDate") Instant startDate, @Param("endDate") Instant endDate);

    @Query("SELECT SUM(p.amount) FROM Payment p WHERE p.status = :status AND p.paidAt BETWEEN :startDate AND :endDate")
    BigDecimal sumByStatusAndDateRange(@Param("status") PaymentStatus status, @Param("startDate") Instant startDate, @Param("endDate") Instant endDate);

    @Query("SELECT SUM(p.amount) FROM Payment p WHERE p.status = 'COMPLETED' AND p.paymentMethod = :method AND p.paidAt BETWEEN :startDate AND :endDate")
    BigDecimal sumByPaymentMethodAndDateRange(@Param("method") com.hospital.api.enums.PaymentMethod method, @Param("startDate") Instant startDate, @Param("endDate") Instant endDate);

    @Query("SELECT COUNT(p) FROM Payment p WHERE p.status = :status AND p.paidAt BETWEEN :startDate AND :endDate")
    Long countByStatusAndDateRange(@Param("status") PaymentStatus status, @Param("startDate") Instant startDate, @Param("endDate") Instant endDate);

    @Query("SELECT SUM(p.amount) FROM Payment p WHERE p.status = 'COMPLETED' AND p.appointment IS NOT NULL AND p.paidAt BETWEEN :startDate AND :endDate")
    BigDecimal sumConsultationRevenueByDateRange(@Param("startDate") Instant startDate, @Param("endDate") Instant endDate);

    @Query("SELECT SUM(p.amount) FROM Payment p WHERE p.status = 'COMPLETED' AND p.labOrder IS NOT NULL AND p.paidAt BETWEEN :startDate AND :endDate")
    BigDecimal sumLabRevenueByDateRange(@Param("startDate") Instant startDate, @Param("endDate") Instant endDate);

    @Query("SELECT COALESCE(SUM(p.amount), 0) FROM Payment p WHERE p.status = 'COMPLETED' AND p.paidAt BETWEEN :start AND :end")
    BigDecimal sumCompletedAmountBetween(@Param("start") Instant start, @Param("end") Instant end);
}
