package com.hospital.api.repository;

import com.hospital.api.entity.LabOrder;
import com.hospital.api.enums.LabOrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;  // ADD THIS IMPORT
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface LabOrderRepository extends JpaRepository<LabOrder, UUID> {

    Optional<LabOrder> findByOrderNumber(String orderNumber);

    @Query("SELECT lo FROM LabOrder lo " +
           "LEFT JOIN FETCH lo.patient p LEFT JOIN FETCH p.user " +
           "LEFT JOIN FETCH lo.doctor d LEFT JOIN FETCH d.user " +
           "LEFT JOIN FETCH lo.items " +
           "WHERE lo.id = :id")
    Optional<LabOrder> findByIdWithPatientUserDoctorUserAndItems(@Param("id") UUID id);

    @Query("SELECT lo FROM LabOrder lo WHERE lo.patient.id = :patientId ORDER BY lo.orderedAt DESC")
    Page<LabOrder> findByPatientId(@Param("patientId") UUID patientId, Pageable pageable);

    @Query("SELECT lo FROM LabOrder lo WHERE lo.doctor.id = :doctorId ORDER BY lo.orderedAt DESC")
    Page<LabOrder> findByDoctorId(@Param("doctorId") UUID doctorId, Pageable pageable);

    @Query("SELECT lo FROM LabOrder lo WHERE lo.status IN :statuses ORDER BY lo.priority DESC, lo.orderedAt")
    List<LabOrder> findByStatuses(@Param("statuses") List<LabOrderStatus> statuses);

    @Query("SELECT lo FROM LabOrder lo WHERE lo.status IN ('ORDERED', 'SAMPLE_COLLECTED', 'IN_PROGRESS') ORDER BY lo.priority DESC, lo.orderedAt")
    Page<LabOrder> findPendingOrders(Pageable pageable);

    @Query("SELECT lo FROM LabOrder lo WHERE lo.doctor.id = :doctorId AND lo.status = 'COMPLETED' ORDER BY lo.completedAt DESC")
    List<LabOrder> findCompletedByDoctorId(@Param("doctorId") UUID doctorId);

    @Query("SELECT lo FROM LabOrder lo WHERE lo.patient.id = :patientId AND lo.status = 'COMPLETED' ORDER BY lo.completedAt DESC")
    List<LabOrder> findCompletedByPatientId(@Param("patientId") UUID patientId);

    @Query("SELECT lo FROM LabOrder lo WHERE lo.appointment.id = :appointmentId")
    List<LabOrder> findByAppointmentId(@Param("appointmentId") UUID appointmentId);

    @Query("SELECT COUNT(lo) FROM LabOrder lo WHERE lo.status IN ('ORDERED', 'SAMPLE_COLLECTED', 'IN_PROGRESS')")
    long countPending();

    @Query("SELECT COUNT(lo) FROM LabOrder lo WHERE lo.patient.id = :patientId")
    long countByPatientId(@Param("patientId") UUID patientId);

    @Query("""
        SELECT lo
        FROM LabOrder lo
        JOIN FETCH lo.patient p
        JOIN FETCH p.user
        JOIN FETCH lo.doctor d
        JOIN FETCH d.user
        LEFT JOIN FETCH lo.items items
        LEFT JOIN FETCH items.labTestType
        WHERE lo.status IN :statuses
          AND DATE(lo.orderedAt) = :date
        ORDER BY lo.priority DESC, lo.orderedAt
        """)
    List<LabOrder> findByDateAndStatuses(
        @Param("date") LocalDate date,
        @Param("statuses") List<LabOrderStatus> statuses
    );

    @Query("SELECT COUNT(lo) FROM LabOrder lo WHERE lo.orderedAt BETWEEN :startDate AND :endDate")
    Long countByDateRange(@Param("startDate") java.time.Instant startDate, @Param("endDate") java.time.Instant endDate);

    @Query("SELECT COUNT(lo) FROM LabOrder lo WHERE lo.status = :status AND lo.orderedAt BETWEEN :startDate AND :endDate")
    Long countByStatusAndDateRange(@Param("status") LabOrderStatus status, @Param("startDate") java.time.Instant startDate, @Param("endDate") java.time.Instant endDate);

    @Query("SELECT lo FROM LabOrder lo WHERE lo.status = 'REPORT_READY' ORDER BY lo.reportReadyAt DESC")
    List<LabOrder> findReportReadyOrders();

    @Query("SELECT lo FROM LabOrder lo WHERE lo.status = 'REPORT_READY' AND lo.doctor.id = :doctorId AND (lo.reviewedByDoctor = false OR lo.reviewedByDoctor IS NULL) ORDER BY lo.reportReadyAt DESC")
    List<LabOrder> findUnreviewedReportsByDoctorId(@Param("doctorId") UUID doctorId);

    @Query("SELECT COUNT(lo) FROM LabOrder lo WHERE lo.status IN ('ORDERED', 'SAMPLE_COLLECTED', 'IN_PROGRESS')")
    long countPendingOrders();

    @Query("SELECT lo FROM LabOrder lo WHERE lo.status IN ('COMPLETED', 'REPORT_READY') ORDER BY lo.completedAt DESC")
    Page<LabOrder> findCompletedOrders(Pageable pageable);

    @Query("SELECT lo FROM LabOrder lo ORDER BY lo.orderedAt DESC")
    Page<LabOrder> findAllOrders(Pageable pageable);

    @Query("SELECT COUNT(lo) FROM LabOrder lo WHERE lo.status = :status")
    long countByStatus(@Param("status") LabOrderStatus status);

    @Query("SELECT COUNT(lo) FROM LabOrder lo WHERE lo.status IN ('COMPLETED', 'REPORT_READY') "
            + "AND lo.completedAt >= :start AND lo.completedAt < :end")
    long countCompletedBetween(@Param("start") java.time.Instant start, @Param("end") java.time.Instant end);


    /** Distinct patient IDs who have a lab order containing the given test type (optionally in non-completed status). */
    @Query("SELECT DISTINCT lo.patient.id FROM LabOrder lo JOIN lo.items i WHERE i.labTestType.id = :labTestTypeId AND lo.status IN ('ORDERED', 'SAMPLE_COLLECTED', 'IN_PROGRESS', 'COMPLETED')")
    List<UUID> findDistinctPatientIdsByLabTestTypeId(@Param("labTestTypeId") UUID labTestTypeId);
}