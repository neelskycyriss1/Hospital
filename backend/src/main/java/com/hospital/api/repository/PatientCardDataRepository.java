package com.hospital.api.repository;

import com.hospital.api.entity.PatientCardData;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PatientCardDataRepository extends JpaRepository<PatientCardData, UUID> {

    Optional<PatientCardData> findByPatientId(UUID patientId);
}
