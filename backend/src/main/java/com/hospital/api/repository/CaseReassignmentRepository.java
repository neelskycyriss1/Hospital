package com.hospital.api.repository;

import com.hospital.api.entity.CaseReassignment;
import com.hospital.api.enums.ReassignmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CaseReassignmentRepository extends JpaRepository<CaseReassignment, UUID> {

    Optional<CaseReassignment> findBySourceAppointmentId(UUID sourceAppointmentId);

    Optional<CaseReassignment> findByReferredAppointmentId(UUID referredAppointmentId);

    @Query("SELECT r FROM CaseReassignment r " +
           "LEFT JOIN FETCH r.sourceAppointment " +
           "LEFT JOIN FETCH r.sourceQueue " +
           "LEFT JOIN FETCH r.fromDoctor " +
           "LEFT JOIN FETCH r.toDoctor " +
           "LEFT JOIN FETCH r.referredAppointment " +
           "LEFT JOIN FETCH r.referredQueue " +
           "WHERE r.fromDoctor.id = :doctorId AND r.status IN :statuses ORDER BY r.createdAt DESC")
    List<CaseReassignment> findByFromDoctorIdAndStatusIn(
            @Param("doctorId") UUID doctorId,
            @Param("statuses") List<ReassignmentStatus> statuses);

    @Query("SELECT r FROM CaseReassignment r " +
           "LEFT JOIN FETCH r.sourceAppointment sa " +
           "LEFT JOIN FETCH sa.patient " +
           "LEFT JOIN FETCH r.sourceQueue " +
           "LEFT JOIN FETCH r.fromDoctor " +
           "LEFT JOIN FETCH r.toDoctor " +
           "LEFT JOIN FETCH r.referredAppointment " +
           "LEFT JOIN FETCH r.referredQueue " +
           "WHERE r.toDoctor.id = :doctorId AND r.status IN :statuses ORDER BY r.createdAt DESC")
    List<CaseReassignment> findByToDoctorIdAndStatusIn(
            @Param("doctorId") UUID doctorId,
            @Param("statuses") List<ReassignmentStatus> statuses);

    @Query("SELECT r FROM CaseReassignment r " +
           "LEFT JOIN FETCH r.sourceAppointment sa " +
           "LEFT JOIN FETCH sa.patient " +
           "LEFT JOIN FETCH r.sourceQueue " +
           "LEFT JOIN FETCH r.fromDoctor " +
           "LEFT JOIN FETCH r.toDoctor " +
           "LEFT JOIN FETCH r.referredAppointment " +
           "LEFT JOIN FETCH r.referredQueue " +
           "WHERE r.status IN :statuses ORDER BY r.createdAt DESC")
    List<CaseReassignment> findAllByStatusIn(@Param("statuses") List<ReassignmentStatus> statuses);
}
