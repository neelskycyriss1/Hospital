package com.hospital.api.service;

import com.hospital.api.dto.admin.AdminPatientReportRequest;
import com.hospital.api.dto.patient.PatientDTO;
import com.hospital.api.entity.DepartmentTreatmentTemplate;
import com.hospital.api.entity.Patient;
import com.hospital.api.entity.TreatmentPlan;
import com.hospital.api.entity.TreatmentPlanMilestone;
import com.hospital.api.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AdminReportService {

    private final PatientRepository patientRepository;
    private final AppointmentRepository appointmentRepository;
    private final TreatmentPlanRepository treatmentPlanRepository;
    private final LabOrderItemRepository labOrderItemRepository;
    private final PatientAttachmentRepository patientAttachmentRepository;
    private final HospitalQueueRepository hospitalQueueRepository;
    private final DepartmentTreatmentTemplateRepository departmentTreatmentTemplateRepository;

    @Transactional(readOnly = true)
    public List<PatientDTO> searchPatients(AdminPatientReportRequest filters) {
        List<Set<UUID>> idSets = new ArrayList<>();

        if (filters.getSearch() != null && !filters.getSearch().isBlank()) {
            idSets.add(new HashSet<>(patientRepository.findActivePatientIdsBySearch(filters.getSearch().trim())));
        }

        if (filters.getGender() != null || hasText(filters.getAddressLike()) || hasText(filters.getChronicConditionsLike())) {
            idSets.add(new HashSet<>(patientRepository.findActivePatientIdsWithFilters(
                    filters.getGender(),
                    blankToNull(filters.getAddressLike()),
                    blankToNull(filters.getChronicConditionsLike())
            )));
        }

        if (filters.getDepartmentId() != null) {
            idSets.add(new HashSet<>(appointmentRepository.findDistinctPatientIdsByDepartmentId(filters.getDepartmentId())));
        }

        if (filters.getDoctorId() != null) {
            idSets.add(new HashSet<>(appointmentRepository.findDistinctPatientIdsByDoctorId(filters.getDoctorId())));
        }

        if (Boolean.TRUE.equals(filters.getActiveTreatmentPlanOnly())) {
            idSets.add(new HashSet<>(treatmentPlanRepository.findDistinctPatientIdsWithActivePlans()));
        }

        if (filters.getLabTestTypeId() != null) {
            idSets.add(new HashSet<>(labOrderItemRepository.findDistinctPatientIdsByLabTestTypeId(filters.getLabTestTypeId())));
        }

        if (filters.getAttachmentType() != null && !filters.getAttachmentType().isBlank()) {
            idSets.add(new HashSet<>(patientAttachmentRepository.findDistinctPatientIdsByAttachmentType(filters.getAttachmentType().trim())));
        }

        if (filters.getChiefComplaintId() != null) {
            idSets.add(new HashSet<>(hospitalQueueRepository.findDistinctPatientIdsByChiefComplaintId(filters.getChiefComplaintId())));
        }

        if (filters.getTreatmentPlanTemplateId() != null) {
            Optional<DepartmentTreatmentTemplate> templateOpt = departmentTreatmentTemplateRepository.findById(filters.getTreatmentPlanTemplateId());
            if (templateOpt.isPresent()) {
                String planName = templateOpt.get().getTemplateName();
                if (filters.getCurrentStageIndex() != null) {
                    List<TreatmentPlan> plans = treatmentPlanRepository.findActivePlansWithMilestonesByPlanName(planName);
                    Set<UUID> stageFilteredIds = plans.stream()
                            .filter(tp -> tp.getMilestones().stream()
                                    .anyMatch(m -> m.getSequenceOrder().equals(filters.getCurrentStageIndex())
                                            && "IN_PROGRESS".equals(m.getStatus())))
                            .map(tp -> tp.getPatient().getId())
                            .collect(Collectors.toSet());
                    idSets.add(stageFilteredIds);
                } else {
                    idSets.add(new HashSet<>(treatmentPlanRepository.findDistinctPatientIdsByActivePlanName(planName)));
                }
            } else {
                idSets.add(Collections.emptySet());
            }
        }

        Set<UUID> finalIds;
        if (idSets.isEmpty()) {
            finalIds = new HashSet<>(patientRepository.findAllActivePatientIds());
        } else {
            finalIds = idSets.get(0);
            for (int i = 1; i < idSets.size(); i++) {
                finalIds.retainAll(idSets.get(i));
            }
        }

        if (finalIds.isEmpty()) {
            return Collections.emptyList();
        }

        List<Patient> patients = patientRepository.findAllById(finalIds);
        return patients.stream()
                .filter(p -> p.getDeletedAt() == null)
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    private PatientDTO mapToDTO(Patient patient) {
        return PatientDTO.builder()
                .id(patient.getId())
                .userId(patient.getUser() != null ? patient.getUser().getId() : null)
                .email(patient.getUser() != null ? patient.getUser().getEmail() : null)
                .phone(patient.getUser() != null ? patient.getUser().getPhone() : null)
                .firstName(patient.getFirstName())
                .lastName(patient.getLastName())
                .dateOfBirth(patient.getDateOfBirth())
                .gender(patient.getGender())
                .bloodGroup(patient.getBloodGroup())
                .address(patient.getAddress())
                .city(patient.getCity())
                .state(patient.getState())
                .postalCode(patient.getPostalCode())
                .emergencyContactName(patient.getEmergencyContactName())
                .emergencyContactPhone(patient.getEmergencyContactPhone())
                .medicalRecordNumber(patient.getMedicalRecordNumber())
                .allergies(patient.getAllergies())
                .chronicConditions(patient.getChronicConditions())
                .build();
    }

    private boolean hasText(String s) {
        return s != null && !s.isBlank();
    }

    private String blankToNull(String s) {
        return (s != null && !s.isBlank()) ? s.trim() : null;
    }
}
