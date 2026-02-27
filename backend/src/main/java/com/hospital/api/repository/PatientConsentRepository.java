package com.hospital.api.repository;

import com.hospital.api.entity.PatientConsent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface PatientConsentRepository extends JpaRepository<PatientConsent, UUID> {
    List<PatientConsent> findByPatientId(UUID patientId);
    List<PatientConsent> findByPatientIdAndStatus(UUID patientId, String status);
    Optional<PatientConsent> findByPatientIdAndConsentFormIdAndStatus(UUID patientId, UUID consentFormId, String status);
    List<PatientConsent> findByAppointmentId(UUID appointmentId);
    List<PatientConsent> findByTreatmentPlanId(UUID treatmentPlanId);
    boolean existsByPatientIdAndConsentFormIdAndStatus(UUID patientId, UUID consentFormId, String status);
}
