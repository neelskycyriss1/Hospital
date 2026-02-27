package com.hospital.api.service;

import com.hospital.api.dto.treatment.DepartmentTreatmentTemplateDTO;
import com.hospital.api.dto.treatment.CreateTreatmentPlanRequest;
import com.hospital.api.dto.treatment.TreatmentPlanDTO;
import com.hospital.api.dto.treatment.TreatmentPlanMilestoneDTO;
import com.hospital.api.entity.*;
import com.hospital.api.exception.ResourceNotFoundException;
import com.hospital.api.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.ArrayList;
import java.util.Collections;

@Service
@RequiredArgsConstructor
@Slf4j
public class DepartmentTreatmentPlanService {

    private final DepartmentTreatmentTemplateRepository templateRepository;

    /**
     * Normalizes default_milestones from DB: can be JSON array [{...}] or object {"stages": [...]}.
     * Returns a list of milestone maps for consistent handling.
     */
    @SuppressWarnings("unchecked")
    public static List<Map<String, Object>> normalizeDefaultMilestones(Object raw) {
        if (raw == null) return List.of();
        if (raw instanceof List) return (List<Map<String, Object>>) raw;
        if (raw instanceof Map) {
            Object stages = ((Map<?, ?>) raw).get("stages");
            if (stages instanceof List) return (List<Map<String, Object>>) stages;
        }
        return Collections.emptyList();
    }
    private final DepartmentRepository departmentRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final AppointmentRepository appointmentRepository;
    private final TreatmentPlanRepository treatmentPlanRepository;
    private final PatientMedicalRecordService patientMedicalRecordService;

    @Transactional(readOnly = true)
    public List<DepartmentTreatmentTemplateDTO> getDefaultTemplatesByDepartment(UUID departmentId) {
        Department department = departmentRepository.findById(departmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", departmentId));

        List<DepartmentTreatmentTemplate> templates = templateRepository.findByDepartmentIdAndActive(departmentId);
        return templates.stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public TreatmentPlanDTO createTreatmentPlanFromTemplate(
            UUID doctorId,
            UUID templateId,
            UUID patientId,
            UUID appointmentId) {
        
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "id", doctorId));

        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "id", patientId));

        DepartmentTreatmentTemplate template = templateRepository.findById(templateId)
                .orElseThrow(() -> new ResourceNotFoundException("DepartmentTreatmentTemplate", "id", templateId));

        Appointment appointment = null;
        if (appointmentId != null) {
            appointment = appointmentRepository.findById(appointmentId).orElse(null);
        }

        // Create treatment plan request from template
        CreateTreatmentPlanRequest request = CreateTreatmentPlanRequest.builder()
                .patientId(patientId)
                .appointmentId(appointmentId)
                .planName(template.getTemplateName())
                .diagnosis(template.getDiagnosisPattern() != null ? template.getDiagnosisPattern() : "As per template")
                .treatmentApproach(template.getTreatmentApproach())
                .treatmentGoals(template.getTreatmentGoals())
                .proceduresPlanned(template.getProceduresPlanned())
                .estimatedDuration(template.getEstimatedDuration())
                .startDate(LocalDate.now())
                .build();

        // Convert default milestones from JSONB to milestone requests
        List<Map<String, Object>> milestonesList = normalizeDefaultMilestones(template.getDefaultMilestones());
        if (!milestonesList.isEmpty()) {
            List<CreateTreatmentPlanRequest.MilestoneRequest> milestones = convertMilestonesFromTemplate(
                    milestonesList, LocalDate.now());
            request.setMilestones(milestones);
        }

        // Use existing service to create the plan
        return patientMedicalRecordService.createTreatmentPlan(doctorId, request);
    }

    @Transactional
    public TreatmentPlanDTO customizeTreatmentPlan(UUID planId, CreateTreatmentPlanRequest request) {
        // Get existing plan
        TreatmentPlan existingPlan = treatmentPlanRepository.findById(planId)
                .orElseThrow(() -> new ResourceNotFoundException("TreatmentPlan", "id", planId));

        // Update fields from request
        if (request.getPlanName() != null) {
            existingPlan.setPlanName(request.getPlanName());
        }
        if (request.getDiagnosis() != null) {
            existingPlan.setDiagnosis(request.getDiagnosis());
        }
        if (request.getTreatmentApproach() != null) {
            existingPlan.setTreatmentApproach(request.getTreatmentApproach());
        }
        if (request.getTreatmentGoals() != null) {
            existingPlan.setTreatmentGoals(request.getTreatmentGoals());
        }
        if (request.getProceduresPlanned() != null) {
            existingPlan.setProceduresPlanned(request.getProceduresPlanned());
        }
        if (request.getEstimatedDuration() != null) {
            existingPlan.setEstimatedDuration(request.getEstimatedDuration());
        }
        if (request.getExpectedEndDate() != null) {
            existingPlan.setExpectedEndDate(request.getExpectedEndDate());
        }

        // Update milestones if provided
        if (request.getMilestones() != null && !request.getMilestones().isEmpty()) {
            // Clear existing milestones and add new ones
            existingPlan.getMilestones().clear();
            for (CreateTreatmentPlanRequest.MilestoneRequest msReq : request.getMilestones()) {
                TreatmentPlanMilestone milestone = TreatmentPlanMilestone.builder()
                        .milestoneName(msReq.getMilestoneName())
                        .description(msReq.getDescription())
                        .targetDate(msReq.getTargetDate())
                        .sequenceOrder(msReq.getSequenceOrder() != null ? msReq.getSequenceOrder() : existingPlan.getMilestones().size() + 1)
                        .build();
                existingPlan.addMilestone(milestone);
            }
        }

        existingPlan = treatmentPlanRepository.save(existingPlan);
        log.info("Customized treatment plan {} for patient {}", planId, existingPlan.getPatient().getId());
        
        // Create DTO manually since mapTreatmentPlanToDTO is private
        return mapTreatmentPlanToDTO(existingPlan);
    }

    @SuppressWarnings("unchecked")
    private List<CreateTreatmentPlanRequest.MilestoneRequest> convertMilestonesFromTemplate(
            List<Map<String, Object>> defaultMilestones, LocalDate startDate) {
        if (defaultMilestones == null || defaultMilestones.isEmpty()) return List.of();
        List<CreateTreatmentPlanRequest.MilestoneRequest> result = new ArrayList<>();
        int order = 1;
        for (Map<String, Object> stage : defaultMilestones) {
            String name = (String) stage.get("name");
            if (name == null) name = (String) stage.get("milestoneName");
            if (name == null || name.isBlank()) continue;
            String desc = stage.containsKey("description") ? String.valueOf(stage.get("description")) : null;
            int targetDays = 0;
            if (stage.containsKey("targetDays")) {
                Object d = stage.get("targetDays");
                if (d instanceof Number) targetDays = ((Number) d).intValue();
            } else if (stage.containsKey("durationDays")) {
                Object d = stage.get("durationDays");
                if (d instanceof Number) targetDays = ((Number) d).intValue();
            }
            LocalDate targetDate = startDate.plusDays(targetDays);
            Integer seq = stage.containsKey("sequenceOrder") && stage.get("sequenceOrder") instanceof Number
                    ? ((Number) stage.get("sequenceOrder")).intValue() : order;
            result.add(CreateTreatmentPlanRequest.MilestoneRequest.builder()
                    .milestoneName(name)
                    .description(desc)
                    .targetDate(targetDate)
                    .sequenceOrder(seq)
                    .build());
            order++;
        }
        return result;
    }

    private TreatmentPlanDTO mapTreatmentPlanToDTO(TreatmentPlan plan) {
        return TreatmentPlanDTO.builder()
                .id(plan.getId())
                .patientId(plan.getPatient().getId())
                .patientName(plan.getPatient().getFullName())
                .patientMrn(plan.getPatient().getMedicalRecordNumber())
                .doctorId(plan.getDoctor().getId())
                .doctorName(plan.getDoctor().getFullName())
                .appointmentId(plan.getAppointment() != null ? plan.getAppointment().getId() : null)
                .planName(plan.getPlanName())
                .diagnosis(plan.getDiagnosis())
                .treatmentGoals(plan.getTreatmentGoals())
                .treatmentApproach(plan.getTreatmentApproach())
                .proceduresPlanned(plan.getProceduresPlanned())
                .estimatedDuration(plan.getEstimatedDuration())
                .startDate(plan.getStartDate())
                .expectedEndDate(plan.getExpectedEndDate())
                .actualEndDate(plan.getActualEndDate())
                .status(plan.getStatus())
                .progressNotes(plan.getProgressNotes())
                .estimatedCost(plan.getEstimatedCost())
                .milestones(plan.getMilestones().stream()
                        .map(this::mapMilestoneToDTO)
                        .collect(Collectors.toList()))
                .createdAt(plan.getCreatedAt())
                .updatedAt(plan.getUpdatedAt())
                .build();
    }

    private TreatmentPlanMilestoneDTO mapMilestoneToDTO(TreatmentPlanMilestone ms) {
        return TreatmentPlanMilestoneDTO.builder()
                .id(ms.getId())
                .treatmentPlanId(ms.getTreatmentPlan().getId())
                .milestoneName(ms.getMilestoneName())
                .description(ms.getDescription())
                .targetDate(ms.getTargetDate())
                .completedDate(ms.getCompletedDate())
                .status(ms.getStatus())
                .notes(ms.getNotes())
                .sequenceOrder(ms.getSequenceOrder())
                .build();
    }

    private DepartmentTreatmentTemplateDTO mapToDTO(DepartmentTreatmentTemplate template) {
        return DepartmentTreatmentTemplateDTO.builder()
                .id(template.getId())
                .departmentId(template.getDepartment().getId())
                .departmentName(template.getDepartment().getName())
                .templateName(template.getTemplateName())
                .diagnosisPattern(template.getDiagnosisPattern())
                .treatmentApproach(template.getTreatmentApproach())
                .treatmentGoals(template.getTreatmentGoals())
                .proceduresPlanned(template.getProceduresPlanned())
                .estimatedDuration(template.getEstimatedDuration())
                .defaultMilestones(normalizeDefaultMilestones(template.getDefaultMilestones()))
                .description(template.getDescription())
                .isActive(template.getIsActive())
                .createdById(template.getCreatedBy() != null ? template.getCreatedBy().getId() : null)
                .createdByName(template.getCreatedBy() != null ? template.getCreatedBy().getFullName() : null)
                .createdAt(template.getCreatedAt())
                .updatedAt(template.getUpdatedAt())
                .build();
    }
}
