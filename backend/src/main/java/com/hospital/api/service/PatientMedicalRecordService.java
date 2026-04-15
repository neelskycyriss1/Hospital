package com.hospital.api.service;

import com.hospital.api.dto.appointment.AppointmentDTO;
import com.hospital.api.dto.common.PageResponse;
import com.hospital.api.dto.discharge.CreateDischargeSummaryRequest;
import com.hospital.api.dto.discharge.DischargeSummaryDTO;
import com.hospital.api.dto.exit.CreateExitSummaryRequest;
import com.hospital.api.dto.exit.ExitSummaryDTO;
import com.hospital.api.dto.lab.LabOrderDTO;
import com.hospital.api.dto.patient.*;
import com.hospital.api.dto.prescription.*;
import com.hospital.api.dto.treatment.*;
import com.hospital.api.entity.*;
import com.hospital.api.exception.BadRequestException;
import com.hospital.api.exception.ResourceNotFoundException;
import com.hospital.api.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.Instant;
import java.time.LocalDate;
import java.time.Period;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;
import com.hospital.api.dto.treatment.ActiveTreatmentStageSummaryDTO;
import com.hospital.api.dto.treatment.UpdateMilestoneRequest;
import java.util.Comparator;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class PatientMedicalRecordService {

    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final AppointmentRepository appointmentRepository;
    private final PatientNoteRepository noteRepository;
    private final PatientAttachmentRepository attachmentRepository;
    private final PrescriptionRepository prescriptionRepository;
    private final TreatmentPlanRepository treatmentPlanRepository;
    private final DischargeSummaryRepository dischargeSummaryRepository;
    private final ExitSummaryRepository exitSummaryRepository;
    private final DoctorPatientAssignmentRepository assignmentRepository;
    private final LabOrderRepository labOrderRepository;
    private final HospitalQueueRepository queueRepository;

    private static final String UPLOAD_DIR = "uploads/patient-files";

    // ==================== Patient Notes ====================

    @Transactional
    public PatientNoteDTO createNote(UUID doctorId, CreatePatientNoteRequest request) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "id", doctorId));

        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "id", request.getPatientId()));

        Appointment appointment = null;
        if (request.getAppointmentId() != null) {
            appointment = appointmentRepository.findById(request.getAppointmentId()).orElse(null);
        }

        PatientNote note = PatientNote.builder()
                .patient(patient)
                .doctor(doctor)
                .appointment(appointment)
                .noteType(request.getNoteType() != null ? request.getNoteType() : "CLINICAL")
                .title(request.getTitle())
                .content(request.getContent())
                .isPrivate(request.getIsPrivate() != null ? request.getIsPrivate() : false)
                .build();

        note = noteRepository.save(note);
        ensurePatientAssignment(doctor, patient);

        log.info("Created note {} for patient {} by doctor {}", note.getId(), patient.getId(), doctor.getId());
        return mapNoteToDTO(note);
    }

    @Transactional(readOnly = true)
    public PageResponse<PatientNoteDTO> getPatientNotes(UUID patientId, Pageable pageable) {
        Page<PatientNote> page = noteRepository.findByPatientId(patientId, pageable);
        return buildPageResponse(page, this::mapNoteToDTO);
    }

    @Transactional
    public PatientNoteDTO updateNote(UUID noteId, CreatePatientNoteRequest request) {
        PatientNote note = noteRepository.findById(noteId)
                .orElseThrow(() -> new ResourceNotFoundException("PatientNote", "id", noteId));

        if (request.getTitle() != null) note.setTitle(request.getTitle());
        if (request.getContent() != null) note.setContent(request.getContent());
        if (request.getNoteType() != null) note.setNoteType(request.getNoteType());
        if (request.getIsPrivate() != null) note.setIsPrivate(request.getIsPrivate());

        note = noteRepository.save(note);
        return mapNoteToDTO(note);
    }

    @Transactional
    public void deleteNote(UUID noteId) {
        PatientNote note = noteRepository.findById(noteId)
                .orElseThrow(() -> new ResourceNotFoundException("PatientNote", "id", noteId));
        note.setDeletedAt(Instant.now());
        noteRepository.save(note);
    }

    // ==================== Patient Attachments ====================

    @Transactional
    public PatientAttachmentDTO uploadAttachment(UUID doctorId, UUID patientId, MultipartFile file,
                                                  String attachmentType, String title, String description,
                                                  String category, LocalDate reportDate, UUID appointmentId) throws IOException {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "id", doctorId));

        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "id", patientId));

        // Create upload directory
        Path uploadPath = Paths.get(UPLOAD_DIR, patient.getId().toString());
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        // Generate unique filename
        String fileName = UUID.randomUUID() + "_" + file.getOriginalFilename();
        Path filePath = uploadPath.resolve(fileName);
        Files.copy(file.getInputStream(), filePath);

        Appointment appointment = null;
        if (appointmentId != null) {
            appointment = appointmentRepository.findById(appointmentId).orElse(null);
        }

        PatientAttachment attachment = PatientAttachment.builder()
                .patient(patient)
                .uploadedByDoctor(doctor)
                .appointment(appointment)
                .fileName(fileName)
                .originalFileName(file.getOriginalFilename())
                .fileType(file.getContentType())
                .fileSize(file.getSize())
                .filePath(filePath.toString())
                .attachmentType(attachmentType)
                .category(category)
                .title(title)
                .description(description)
                .reportDate(reportDate)
                .build();

        attachment = attachmentRepository.save(attachment);
        ensurePatientAssignment(doctor, patient);

        log.info("Uploaded attachment {} for patient {} by doctor {}", attachment.getId(), patient.getId(), doctor.getId());
        return mapAttachmentToDTO(attachment);
    }

    @Transactional(readOnly = true)
    public PageResponse<PatientAttachmentDTO> getPatientAttachments(UUID patientId, Pageable pageable) {
        Page<PatientAttachment> page = attachmentRepository.findByPatientId(patientId, pageable);
        return buildPageResponse(page, this::mapAttachmentToDTO);
    }

    @Transactional(readOnly = true)
    public List<PatientAttachmentDTO> getPatientAttachmentsByType(UUID patientId, String attachmentType) {
        return attachmentRepository.findByPatientIdAndType(patientId, attachmentType).stream()
                .map(this::mapAttachmentToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteAttachment(UUID attachmentId) {
        PatientAttachment attachment = attachmentRepository.findById(attachmentId)
                .orElseThrow(() -> new ResourceNotFoundException("PatientAttachment", "id", attachmentId));
        attachment.setDeletedAt(Instant.now());
        attachmentRepository.save(attachment);
    }

    @Transactional(readOnly = true)
    public PatientAttachment getAttachmentForDownload(UUID attachmentId, UUID doctorId) {
        PatientAttachment attachment = attachmentRepository.findById(attachmentId)
                .orElseThrow(() -> new ResourceNotFoundException("PatientAttachment", "id", attachmentId));
        if (attachment.getDeletedAt() != null) {
            throw new ResourceNotFoundException("PatientAttachment", "id", attachmentId);
        }
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "id", doctorId));
        ensurePatientAssignment(doctor, attachment.getPatient());
        return attachment;
    }

    // ==================== Prescriptions ====================

    @Transactional
    public PrescriptionDTO createPrescription(UUID doctorId, CreatePrescriptionRequest request) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "id", doctorId));

        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "id", request.getPatientId()));

        Appointment appointment = null;
        if (request.getAppointmentId() != null) {
            appointment = appointmentRepository.findById(request.getAppointmentId()).orElse(null);
        }

        Prescription prescription = Prescription.builder()
                .patient(patient)
                .doctor(doctor)
                .appointment(appointment)
                .diagnosis(request.getDiagnosis())
                .chiefComplaint(request.getChiefComplaint())
                .bloodPressure(request.getBloodPressure())
                .pulseRate(request.getPulseRate())
                .temperature(request.getTemperature())
                .weight(request.getWeight())
                .height(request.getHeight())
                .spo2(request.getSpo2())
                .clinicalNotes(request.getClinicalNotes())
                .advice(request.getAdvice())
                .followUpDate(request.getFollowUpDate())
                .followUpInstructions(request.getFollowUpInstructions())
                .build();

        // Add prescription items
        if (request.getItems() != null) {
            for (PrescriptionItemRequest itemReq : request.getItems()) {
                PrescriptionItem item = PrescriptionItem.builder()
                        .medicineName(itemReq.getMedicineName())
                        .genericName(itemReq.getGenericName())
                        .dosage(itemReq.getDosage())
                        .frequency(itemReq.getFrequency())
                        .duration(itemReq.getDuration())
                        .route(itemReq.getRoute())
                        .instructions(itemReq.getInstructions())
                        .quantity(itemReq.getQuantity())
                        .build();
                prescription.addItem(item);
            }
        }

        prescription = prescriptionRepository.save(prescription);
        ensurePatientAssignment(doctor, patient);

        log.info("Created prescription {} for patient {} by doctor {}", prescription.getPrescriptionNumber(), patient.getId(), doctor.getId());
        return mapPrescriptionToDTO(prescription);
    }

    @Transactional(readOnly = true)
    public PageResponse<PrescriptionDTO> getPatientPrescriptions(UUID patientId, Pageable pageable) {
        Page<Prescription> page = prescriptionRepository.findByPatientId(patientId, pageable);
        return buildPageResponse(page, this::mapPrescriptionToDTO);
    }

    @Transactional(readOnly = true)
    public PrescriptionDTO getPrescriptionById(UUID prescriptionId) {
        Prescription prescription = prescriptionRepository.findById(prescriptionId)
                .orElseThrow(() -> new ResourceNotFoundException("Prescription", "id", prescriptionId));
        return mapPrescriptionToDTO(prescription);
    }

    // ==================== Treatment Plans ====================

    @Transactional
    public TreatmentPlanDTO createTreatmentPlan(UUID doctorId, CreateTreatmentPlanRequest request) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "id", doctorId));

        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "id", request.getPatientId()));

        Appointment appointment = null;
        if (request.getAppointmentId() != null) {
            appointment = appointmentRepository.findById(request.getAppointmentId()).orElse(null);
        }

        TreatmentPlan plan = TreatmentPlan.builder()
                .patient(patient)
                .doctor(doctor)
                .appointment(appointment)
                .planName(request.getPlanName())
                .diagnosis(request.getDiagnosis())
                .treatmentGoals(request.getTreatmentGoals())
                .treatmentApproach(request.getTreatmentApproach())
                .proceduresPlanned(request.getProceduresPlanned())
                .estimatedDuration(request.getEstimatedDuration())
                .startDate(request.getStartDate() != null ? request.getStartDate() : LocalDate.now())
                .expectedEndDate(request.getExpectedEndDate())
                .estimatedCost(request.getEstimatedCost())
                .build();

        // Add milestones
        if (request.getMilestones() != null) {
            int order = 1;
            for (CreateTreatmentPlanRequest.MilestoneRequest msReq : request.getMilestones()) {
                TreatmentPlanMilestone milestone = TreatmentPlanMilestone.builder()
                        .milestoneName(msReq.getMilestoneName())
                        .description(msReq.getDescription())
                        .targetDate(msReq.getTargetDate())
                        .sequenceOrder(msReq.getSequenceOrder() != null ? msReq.getSequenceOrder() : order++)
                        .build();
                plan.addMilestone(milestone);
            }
        }

        plan = treatmentPlanRepository.save(plan);
        ensurePatientAssignment(doctor, patient);

        log.info("Created treatment plan {} for patient {} by doctor {}", plan.getId(), patient.getId(), doctor.getId());
        return mapTreatmentPlanToDTO(plan);
    }

    @Transactional(readOnly = true)
    public PageResponse<TreatmentPlanDTO> getPatientTreatmentPlans(UUID patientId, Pageable pageable) {
        Page<TreatmentPlan> page = treatmentPlanRepository.findByPatientId(patientId, pageable);
        return buildPageResponse(page, this::mapTreatmentPlanToDTO);
    }

    @Transactional
    public TreatmentPlanDTO updateTreatmentPlanStatus(UUID planId, String status, String progressNotes) {
        TreatmentPlan plan = treatmentPlanRepository.findById(planId)
                .orElseThrow(() -> new ResourceNotFoundException("TreatmentPlan", "id", planId));

        plan.setStatus(status);
        if (progressNotes != null) {
            plan.setProgressNotes(progressNotes);
        }
        if ("COMPLETED".equals(status)) {
            plan.setActualEndDate(LocalDate.now());
        }

        plan = treatmentPlanRepository.save(plan);
        return mapTreatmentPlanToDTO(plan);
    }
@Transactional(readOnly = true)
public Optional<ActiveTreatmentStageSummaryDTO> getActiveTreatmentStageSummary(UUID patientId) {
    List<TreatmentPlan> active = treatmentPlanRepository.findActiveByPatientId(patientId);
    if (active.isEmpty()) return Optional.empty();
    TreatmentPlan plan = active.get(0);
    List<TreatmentPlanMilestone> sorted = plan.getMilestones().stream()
            .sorted(Comparator.comparing(TreatmentPlanMilestone::getSequenceOrder, Comparator.nullsLast(Comparator.naturalOrder())))
            .toList();
    if (sorted.isEmpty()) return Optional.empty();
    int total = sorted.size();
    int currentIndex = 1;
    String currentName = sorted.get(0).getMilestoneName();
    for (TreatmentPlanMilestone m : sorted) {
        if (!"COMPLETED".equalsIgnoreCase(m.getStatus())) {
            currentIndex = m.getSequenceOrder() != null ? m.getSequenceOrder() : currentIndex;
            currentName = m.getMilestoneName();
            break;
        }
        currentIndex = m.getSequenceOrder() != null ? m.getSequenceOrder() : currentIndex;
        currentName = m.getMilestoneName();
    }
    // If all completed, current = last stage
    TreatmentPlanMilestone last = sorted.get(sorted.size() - 1);
    if ("COMPLETED".equalsIgnoreCase(last.getStatus())) {
        currentIndex = last.getSequenceOrder() != null ? last.getSequenceOrder() : total;
        currentName = last.getMilestoneName();
    }
    return Optional.of(ActiveTreatmentStageSummaryDTO.builder()
            .planId(plan.getId())
            .planName(plan.getPlanName())
            .currentStageIndex(currentIndex)
            .currentStageName(currentName)
            .totalStages(total)
            .planStatus(plan.getStatus())
            .build());
}

@Transactional(readOnly = true)
public TreatmentPlanDTO getTreatmentPlanById(UUID planId) {
    TreatmentPlan plan = treatmentPlanRepository.findById(planId)
            .orElseThrow(() -> new ResourceNotFoundException("TreatmentPlan", "id", planId));
    return mapTreatmentPlanToDTO(plan);
}

@Transactional
public TreatmentPlanDTO completeMilestone(UUID planId, UUID milestoneId) {
    TreatmentPlan plan = treatmentPlanRepository.findById(planId)
            .orElseThrow(() -> new ResourceNotFoundException("TreatmentPlan", "id", planId));
    TreatmentPlanMilestone milestone = plan.getMilestones().stream()
            .filter(m -> m.getId().equals(milestoneId))
            .findFirst()
            .orElseThrow(() -> new ResourceNotFoundException("Milestone", "id", milestoneId));
    if ("COMPLETED".equalsIgnoreCase(milestone.getStatus())) {
        return mapTreatmentPlanToDTO(plan);
    }
    milestone.setStatus("COMPLETED");
    milestone.setCompletedDate(LocalDate.now());
    plan = treatmentPlanRepository.save(plan);
    // Optional: send notification (e.g. NotificationService.sendTreatmentStageCompletionNotification)
    return mapTreatmentPlanToDTO(plan);
}

@Transactional
public TreatmentPlanDTO updateMilestone(UUID planId, UUID milestoneId, UpdateMilestoneRequest request) {
    TreatmentPlan plan = treatmentPlanRepository.findById(planId)
            .orElseThrow(() -> new ResourceNotFoundException("TreatmentPlan", "id", planId));
    TreatmentPlanMilestone milestone = plan.getMilestones().stream()
            .filter(m -> m.getId().equals(milestoneId))
            .findFirst()
            .orElseThrow(() -> new ResourceNotFoundException("Milestone", "id", milestoneId));
    if (request.getMilestoneName() != null && !request.getMilestoneName().isBlank()) {
        milestone.setMilestoneName(request.getMilestoneName());
    }
    if (request.getDescription() != null) milestone.setDescription(request.getDescription());
    if (request.getTargetDate() != null) milestone.setTargetDate(request.getTargetDate());
    if (request.getNotes() != null) milestone.setNotes(request.getNotes());
    plan = treatmentPlanRepository.save(plan);
    return mapTreatmentPlanToDTO(plan);
}
    // ==================== Exit Summaries (Outpatient) ====================

    @Transactional
    public ExitSummaryDTO createExitSummary(UUID doctorId, CreateExitSummaryRequest request) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "id", doctorId));

        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "id", request.getPatientId()));

        Appointment appointment = null;
        if (request.getAppointmentId() != null) {
            appointment = appointmentRepository.findById(request.getAppointmentId()).orElse(null);
        }

        ExitSummary summary = ExitSummary.builder()
                .patient(patient)
                .doctor(doctor)
                .appointment(appointment)
                .consultationDate(request.getConsultationDate() != null ? request.getConsultationDate() : LocalDate.now())
                .diagnosis(request.getDiagnosis())
                .secondaryDiagnosis(request.getSecondaryDiagnosis())
                .treatmentGiven(request.getTreatmentGiven())
                .prescriptionSummary(request.getPrescriptionSummary())
                .labOrdersSummary(request.getLabOrdersSummary())
                .followUpDate(request.getFollowUpDate())
                .followUpInstructions(request.getFollowUpInstructions())
                .advice(request.getAdvice())
                .clinicalNotes(request.getClinicalNotes())
                .build();

        summary = exitSummaryRepository.save(summary);
        ensurePatientAssignment(doctor, patient);

        log.info("Created exit summary {} for patient {} by doctor {}", summary.getSummaryNumber(), patient.getId(), doctor.getId());
        return mapExitSummaryToDTO(summary);
    }

    @Transactional(readOnly = true)
    public ExitSummaryDTO getExitSummaryById(UUID summaryId) {
        ExitSummary summary = exitSummaryRepository.findById(summaryId)
                .orElseThrow(() -> new ResourceNotFoundException("ExitSummary", "id", summaryId));
        return mapExitSummaryToDTO(summary);
    }

    @Transactional(readOnly = true)
    public List<ExitSummaryDTO> getPatientExitSummaries(UUID patientId) {
        return exitSummaryRepository.findAllByPatientId(patientId).stream()
                .map(this::mapExitSummaryToDTO)
                .collect(Collectors.toList());
    }

    // ==================== Discharge Summaries ====================

    @Transactional
    public DischargeSummaryDTO createDischargeSummary(UUID doctorId, CreateDischargeSummaryRequest request) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "id", doctorId));

        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "id", request.getPatientId()));

        Appointment appointment = null;
        if (request.getAppointmentId() != null) {
            appointment = appointmentRepository.findById(request.getAppointmentId()).orElse(null);
        }

        DischargeSummary summary = DischargeSummary.builder()
                .patient(patient)
                .doctor(doctor)
                .appointment(appointment)
                .admissionDate(request.getAdmissionDate())
                .dischargeDate(request.getDischargeDate() != null ? request.getDischargeDate() : LocalDate.now())
                .admissionDiagnosis(request.getAdmissionDiagnosis())
                .finalDiagnosis(request.getFinalDiagnosis())
                .secondaryDiagnosis(request.getSecondaryDiagnosis())
                .treatmentGiven(request.getTreatmentGiven())
                .proceduresPerformed(request.getProceduresPerformed())
                .investigationSummary(request.getInvestigationSummary())
                .conditionAtAdmission(request.getConditionAtAdmission())
                .conditionAtDischarge(request.getConditionAtDischarge())
                .dischargeType(request.getDischargeType() != null ? request.getDischargeType() : "REGULAR")
                .followUpInstructions(request.getFollowUpInstructions())
                .followUpDate(request.getFollowUpDate())
                .medicationsOnDischarge(request.getMedicationsOnDischarge())
                .dietaryInstructions(request.getDietaryInstructions())
                .activityRestrictions(request.getActivityRestrictions())
                .warningSigns(request.getWarningSigns())
                .emergencyInstructions(request.getEmergencyInstructions())
                .build();

        summary = dischargeSummaryRepository.save(summary);
        ensurePatientAssignment(doctor, patient);

        log.info("Created discharge summary {} for patient {} by doctor {}", summary.getSummaryNumber(), patient.getId(), doctor.getId());
        return mapDischargeSummaryToDTO(summary);
    }

    @Transactional(readOnly = true)
    public List<DischargeSummaryDTO> getPatientDischargeSummaries(UUID patientId) {
        return dischargeSummaryRepository.findAllByPatientId(patientId).stream()
                .map(this::mapDischargeSummaryToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public DischargeSummaryDTO finalizeDischargeSummary(UUID summaryId, UUID doctorId) {
        DischargeSummary summary = dischargeSummaryRepository.findById(summaryId)
                .orElseThrow(() -> new ResourceNotFoundException("DischargeSummary", "id", summaryId));

        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "id", doctorId));

        summary.setIsFinalized(true);
        summary.setFinalizedAt(Instant.now());
        summary.setFinalizedBy(doctor);

        summary = dischargeSummaryRepository.save(summary);
        return mapDischargeSummaryToDTO(summary);
    }

    // ==================== Patient Assignment & List ====================

    @Transactional(readOnly = true)
    public PageResponse<PatientDTO> getDoctorPatients(UUID doctorId, String search, Pageable pageable) {
        // Get patient IDs from both assignments AND appointments (filter by search applied in memory below)
        List<UUID> patientIdsFromAppointments = appointmentRepository.findDistinctPatientIdsByDoctorId(doctorId);

        // Get patient IDs from assignments
        List<UUID> patientIdsFromAssignments = assignmentRepository.findAllActiveByDoctorId(doctorId).stream()
                .map(a -> a.getPatient().getId())
                .collect(Collectors.toList());

        // Get patient IDs from walk-in queue entries
        List<UUID> patientIdsFromWalkIns = queueRepository.findDistinctWalkInPatientIdsByDoctorId(doctorId);

        // Combine and deduplicate
        java.util.Set<UUID> allPatientIds = new java.util.LinkedHashSet<>(patientIdsFromAppointments);
        allPatientIds.addAll(patientIdsFromAssignments);
        allPatientIds.addAll(patientIdsFromWalkIns);

        // Apply search filter if provided (name, phone, place, illness)
        List<Patient> patients;
        if (search != null && !search.isBlank()) {
            String searchLower = search.toLowerCase().trim();
            patients = allPatientIds.stream()
                    .map(id -> patientRepository.findById(id).orElse(null))
                    .filter(p -> p != null)
                    .filter(p -> matchesSearch(p, searchLower))
                    .collect(Collectors.toList());
        } else {
            patients = allPatientIds.stream()
                    .map(id -> patientRepository.findById(id).orElse(null))
                    .filter(p -> p != null)
                    .collect(Collectors.toList());
        }

        // Manual pagination
        int start = (int) pageable.getOffset();
        int end = Math.min(start + pageable.getPageSize(), patients.size());
        List<Patient> pageContent = start < patients.size() ? patients.subList(start, end) : List.of();

        int totalPages = (int) Math.ceil((double) patients.size() / pageable.getPageSize());

        return PageResponse.<PatientDTO>builder()
               .content(pageContent.stream()
                .map(p -> {
                        PatientDTO dto = mapPatientToDTO(p);
                        dto.setActiveTreatmentStageSummary(getActiveTreatmentStageSummary(p.getId()).orElse(null));
                        return dto;
                })
                .collect(Collectors.toList()))
                .page(pageable.getPageNumber())
                .size(pageable.getPageSize())
                .totalElements(patients.size())
                .totalPages(totalPages)
                .first(pageable.getPageNumber() == 0)
                .last(pageable.getPageNumber() >= totalPages - 1)
                .build();
    }

    @Transactional(readOnly = true)
    public PageResponse<PatientDTO> getDepartmentPatients(UUID departmentId, String search, Pageable pageable) {
        List<UUID> patientIdsFromAppointments = appointmentRepository.findDistinctPatientIdsByDepartmentId(departmentId);
        List<UUID> patientIdsFromAssignments = assignmentRepository.findAllActiveByDepartmentId(departmentId).stream()
                .map(a -> a.getPatient().getId())
                .collect(Collectors.toList());
        List<UUID> patientIdsFromWalkIns = queueRepository.findDistinctWalkInPatientIdsByDepartmentId(departmentId);

        java.util.Set<UUID> allPatientIds = new java.util.LinkedHashSet<>(patientIdsFromAppointments);
        allPatientIds.addAll(patientIdsFromAssignments);
        allPatientIds.addAll(patientIdsFromWalkIns);

        List<Patient> patients;
        if (search != null && !search.isBlank()) {
            String searchLower = search.toLowerCase().trim();
            patients = allPatientIds.stream()
                    .map(id -> patientRepository.findById(id).orElse(null))
                    .filter(p -> p != null)
                    .filter(p -> matchesSearch(p, searchLower))
                    .collect(Collectors.toList());
        } else {
            patients = allPatientIds.stream()
                    .map(id -> patientRepository.findById(id).orElse(null))
                    .filter(p -> p != null)
                    .collect(Collectors.toList());
        }

        int start = (int) pageable.getOffset();
        int end = Math.min(start + pageable.getPageSize(), patients.size());
        List<Patient> pageContent = start < patients.size() ? patients.subList(start, end) : List.of();
        int totalPages = (int) Math.ceil((double) patients.size() / pageable.getPageSize());

        return PageResponse.<PatientDTO>builder()
                .content(pageContent.stream()
                        .map(p -> {
                            PatientDTO dto = mapPatientToDTO(p);
                            dto.setActiveTreatmentStageSummary(getActiveTreatmentStageSummary(p.getId()).orElse(null));
                            return dto;
                        })
                        .collect(Collectors.toList()))
                .page(pageable.getPageNumber())
                .size(pageable.getPageSize())
                .totalElements(patients.size())
                .totalPages(totalPages)
                .first(pageable.getPageNumber() == 0)
                .last(pageable.getPageNumber() >= totalPages - 1)
                .build();
    }

    private boolean matchesSearch(Patient p, String searchLower) {
        String userPhone = (p.getUser() != null && p.getUser().getPhone() != null) ? p.getUser().getPhone().toLowerCase() : null;
        String emergencyPhone = (p.getEmergencyContactPhone() != null) ? p.getEmergencyContactPhone().toLowerCase() : null;
        return (p.getFirstName() != null && p.getFirstName().toLowerCase().contains(searchLower))
                || (p.getLastName() != null && p.getLastName().toLowerCase().contains(searchLower))
                || (p.getMedicalRecordNumber() != null && p.getMedicalRecordNumber().toLowerCase().contains(searchLower))
                || (userPhone != null && userPhone.contains(searchLower))
                || (emergencyPhone != null && emergencyPhone.contains(searchLower))
                || (p.getAddress() != null && p.getAddress().toLowerCase().contains(searchLower))
                || (p.getCity() != null && p.getCity().toLowerCase().contains(searchLower))
                || (p.getState() != null && p.getState().toLowerCase().contains(searchLower))
                || (p.getPostalCode() != null && p.getPostalCode().toLowerCase().contains(searchLower))
                || (p.getAllergies() != null && p.getAllergies().toLowerCase().contains(searchLower))
                || (p.getChronicConditions() != null && p.getChronicConditions().toLowerCase().contains(searchLower));
    }

    // ==================== Consultation History ====================

    @Transactional(readOnly = true)
    public PageResponse<AppointmentDTO> getPatientConsultations(UUID patientId, String filter, Pageable pageable) {
        // Verify patient exists
        patientRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "id", patientId));

        Page<Appointment> page;
        
        if ("completed".equalsIgnoreCase(filter)) {
            page = appointmentRepository.findByPatientIdAndStatus(patientId, 
                    com.hospital.api.enums.AppointmentStatus.COMPLETED, pageable);
        } else if ("cancelled".equalsIgnoreCase(filter)) {
            page = appointmentRepository.findByPatientIdAndStatusIn(patientId, 
                    List.of(com.hospital.api.enums.AppointmentStatus.CANCELLED, 
                            com.hospital.api.enums.AppointmentStatus.NO_SHOW), pageable);
        } else {
            page = appointmentRepository.findByPatientId(patientId, pageable);
        }

        return PageResponse.<AppointmentDTO>builder()
                .content(page.getContent().stream().map(this::mapAppointmentToDTO).collect(Collectors.toList()))
                .page(page.getNumber())
                .size(page.getSize())
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .first(page.isFirst())
                .last(page.isLast())
                .build();
    }

    // ==================== 360 Degree Patient Profile ====================

    @Transactional(readOnly = true)
    public PatientFullProfileDTO getPatientFullProfile(UUID patientId) {
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "id", patientId));

        // Counts
        long notesCount = noteRepository.countByPatientId(patientId);
        long attachmentsCount = attachmentRepository.countByPatientId(patientId);
        long prescriptionsCount = prescriptionRepository.countByPatientId(patientId);
        long treatmentPlansCount = treatmentPlanRepository.countByPatientId(patientId);
        long appointmentsCount = appointmentRepository.countByPatientId(patientId);
        long labOrdersCount = labOrderRepository.countByPatientId(patientId);

        // Recent records
        List<PatientNoteDTO> recentNotes = noteRepository.findByPatientId(patientId, Pageable.ofSize(5))
                .getContent().stream().map(this::mapNoteToDTO).collect(Collectors.toList());

        List<PatientAttachmentDTO> recentAttachments = attachmentRepository.findByPatientId(patientId, Pageable.ofSize(5))
                .getContent().stream().map(this::mapAttachmentToDTO).collect(Collectors.toList());

        List<PrescriptionDTO> recentPrescriptions = prescriptionRepository.findByPatientId(patientId, Pageable.ofSize(5))
                .getContent().stream().map(this::mapPrescriptionToDTO).collect(Collectors.toList());

        // Recent appointments
        List<AppointmentDTO> recentAppointments = appointmentRepository.findByPatientId(patientId, Pageable.ofSize(5))
                .getContent().stream().map(this::mapAppointmentToDTO).collect(Collectors.toList());

        List<TreatmentPlanDTO> activeTreatmentPlans = treatmentPlanRepository.findActiveByPatientId(patientId).stream()
                .map(this::mapTreatmentPlanToDTO).collect(Collectors.toList());

        List<DischargeSummaryDTO> dischargeSummaries = dischargeSummaryRepository.findAllByPatientId(patientId).stream()
                .map(this::mapDischargeSummaryToDTO).collect(Collectors.toList());

        // Assigned doctors
        List<PatientFullProfileDTO.AssignedDoctorDTO> assignedDoctors = assignmentRepository.findActiveByPatientId(patientId).stream()
                .map(a -> PatientFullProfileDTO.AssignedDoctorDTO.builder()
                        .doctorId(a.getDoctor().getId())
                        .doctorName(a.getDoctor().getFullName())
                        .specialization(a.getDoctor().getSpecialization())
                        .departmentId(a.getDoctor().getDepartment() != null ? a.getDoctor().getDepartment().getId() : null)
                        .departmentName(a.getDoctor().getDepartment() != null ? a.getDoctor().getDepartment().getName() : null)
                        .assignmentType(a.getAssignmentType())
                        .assignedDate(a.getAssignedDate())
                        .lastVisitDate(a.getLastVisitDate())
                        .build())
                .collect(Collectors.toList());

        // Calculate age
        Integer age = null;
        if (patient.getDateOfBirth() != null) {
            age = Period.between(patient.getDateOfBirth(), LocalDate.now()).getYears();
        }

        return PatientFullProfileDTO.builder()
                .id(patient.getId())
                .userId(patient.getUser().getId())
                .email(patient.getUser().getEmail())
                .phone(patient.getUser().getPhone())
                .firstName(patient.getFirstName())
                .lastName(patient.getLastName())
                .fullName(patient.getFullName())
                .dateOfBirth(patient.getDateOfBirth())
                .age(age)
                .gender(patient.getGender().name())
                .bloodGroup(patient.getBloodGroup())
                .medicalRecordNumber(patient.getMedicalRecordNumber())
                .address(patient.getAddress())
                .city(patient.getCity())
                .state(patient.getState())
                .postalCode(patient.getPostalCode())
                .emergencyContactName(patient.getEmergencyContactName())
                .emergencyContactPhone(patient.getEmergencyContactPhone())
                .allergies(patient.getAllergies())
                .chronicConditions(patient.getChronicConditions())
                .totalAppointments((int) appointmentsCount)
                .totalPrescriptions((int) prescriptionsCount)
                .totalLabOrders((int) labOrdersCount)
                .totalNotes((int) notesCount)
                .totalAttachments((int) attachmentsCount)
                .totalTreatmentPlans((int) treatmentPlansCount)
                .recentNotes(recentNotes)
                .recentAttachments(recentAttachments)
                .recentPrescriptions(recentPrescriptions)
                .recentAppointments(recentAppointments)
                .recentLabOrders(List.of()) // Lab orders are managed separately
                .activeTreatmentPlans(activeTreatmentPlans)
                .dischargeSummaries(dischargeSummaries)
                .assignedDoctors(assignedDoctors)
                .activeTreatmentStageSummary(getActiveTreatmentStageSummary(patientId).orElse(null))
                .build();
    }

    // ==================== Helper Methods ====================

    private AppointmentDTO mapAppointmentToDTO(Appointment appointment) {
        Integer queueNumber = null;
        if (appointment.getQueueEntry() != null) {
            queueNumber = appointment.getQueueEntry().getQueueNumber();
        }

        return AppointmentDTO.builder()
                .id(appointment.getId())
                .patientId(appointment.getPatient().getId())
                .patientName(appointment.getPatient().getFullName())
                .patientMrn(appointment.getPatient().getMedicalRecordNumber())
                .doctorId(appointment.getDoctor().getId())
                .doctorName(appointment.getDoctor().getFullName())
                .doctorSpecialization(appointment.getDoctor().getSpecialization())
                .departmentName(appointment.getDoctor().getDepartment().getName())
                .appointmentDate(appointment.getAppointmentDate())
                .startTime(appointment.getStartTime())
                .endTime(appointment.getEndTime())
                .status(appointment.getStatus())
                .reasonForVisit(appointment.getReasonForVisit())
                .notes(appointment.getNotes())
                .queueNumber(queueNumber)
                .checkedInAt(appointment.getCheckedInAt())
                .consultationStartedAt(appointment.getConsultationStartedAt())
                .consultationEndedAt(appointment.getConsultationEndedAt())
                .build();
    }

    private void ensurePatientAssignment(Doctor doctor, Patient patient) {
        if (!assignmentRepository.existsByDoctorIdAndPatientId(doctor.getId(), patient.getId())) {
            DoctorPatientAssignment assignment = DoctorPatientAssignment.builder()
                    .doctor(doctor)
                    .patient(patient)
                    .assignmentType("TREATING")
                    .isActive(true)
                    .assignedDate(LocalDate.now())
                    .lastVisitDate(LocalDate.now())
                    .build();
            assignmentRepository.save(assignment);
        } else {
            assignmentRepository.findByDoctorIdAndPatientId(doctor.getId(), patient.getId())
                    .ifPresent(a -> {
                        a.setLastVisitDate(LocalDate.now());
                        assignmentRepository.save(a);
                    });
        }
    }

    private PatientNoteDTO mapNoteToDTO(PatientNote note) {
        return PatientNoteDTO.builder()
                .id(note.getId())
                .patientId(note.getPatient().getId())
                .patientName(note.getPatient().getFullName())
                .doctorId(note.getDoctor().getId())
                .doctorName(note.getDoctor().getFullName())
                .appointmentId(note.getAppointment() != null ? note.getAppointment().getId() : null)
                .noteType(note.getNoteType())
                .title(note.getTitle())
                .content(note.getContent())
                .isPrivate(note.getIsPrivate())
                .createdAt(note.getCreatedAt())
                .updatedAt(note.getUpdatedAt())
                .build();
    }

    private PatientAttachmentDTO mapAttachmentToDTO(PatientAttachment att) {
        return PatientAttachmentDTO.builder()
                .id(att.getId())
                .patientId(att.getPatient().getId())
                .patientName(att.getPatient().getFullName())
                .uploadedByDoctorId(att.getUploadedByDoctor() != null ? att.getUploadedByDoctor().getId() : null)
                .uploadedByDoctorName(att.getUploadedByDoctor() != null ? att.getUploadedByDoctor().getFullName() : null)
                .uploadedByLabTechId(att.getUploadedByLabTech() != null ? att.getUploadedByLabTech().getId() : null)
                .uploadedByLabTechName(att.getUploadedByLabTech() != null ? att.getUploadedByLabTech().getFullName() : null)
                .appointmentId(att.getAppointment() != null ? att.getAppointment().getId() : null)
                .labOrderId(att.getLabOrder() != null ? att.getLabOrder().getId() : null)
                .fileName(att.getFileName())
                .originalFileName(att.getOriginalFileName())
                .fileType(att.getFileType())
                .fileSize(att.getFileSize())
                .filePath(att.getFilePath())
                .attachmentType(att.getAttachmentType())
                .category(att.getCategory())
                .title(att.getTitle())
                .description(att.getDescription())
                .reportDate(att.getReportDate())
                .isVerified(att.getIsVerified())
                .verifiedById(att.getVerifiedBy() != null ? att.getVerifiedBy().getId() : null)
                .verifiedByName(att.getVerifiedBy() != null ? att.getVerifiedBy().getFullName() : null)
                .verifiedAt(att.getVerifiedAt())
                .createdAt(att.getCreatedAt())
                .updatedAt(att.getUpdatedAt())
                .build();
    }

    private PrescriptionDTO mapPrescriptionToDTO(Prescription p) {
        return PrescriptionDTO.builder()
                .id(p.getId())
                .patientId(p.getPatient().getId())
                .patientName(p.getPatient().getFullName())
                .patientMrn(p.getPatient().getMedicalRecordNumber())
                .doctorId(p.getDoctor().getId())
                .doctorName(p.getDoctor().getFullName())
                .doctorSpecialization(p.getDoctor().getSpecialization())
                .appointmentId(p.getAppointment() != null ? p.getAppointment().getId() : null)
                .prescriptionNumber(p.getPrescriptionNumber())
                .prescriptionDate(p.getPrescriptionDate())
                .diagnosis(p.getDiagnosis())
                .chiefComplaint(p.getChiefComplaint())
                .bloodPressure(p.getBloodPressure())
                .pulseRate(p.getPulseRate())
                .temperature(p.getTemperature())
                .weight(p.getWeight())
                .height(p.getHeight())
                .spo2(p.getSpo2())
                .clinicalNotes(p.getClinicalNotes())
                .advice(p.getAdvice())
                .followUpDate(p.getFollowUpDate())
                .followUpInstructions(p.getFollowUpInstructions())
                .status(p.getStatus())
                .items(p.getItems().stream().map(this::mapPrescriptionItemToDTO).collect(Collectors.toList()))
                .createdAt(p.getCreatedAt())
                .updatedAt(p.getUpdatedAt())
                .build();
    }

    private PrescriptionItemDTO mapPrescriptionItemToDTO(PrescriptionItem item) {
        return PrescriptionItemDTO.builder()
                .id(item.getId())
                .prescriptionId(item.getPrescription().getId())
                .medicineName(item.getMedicineName())
                .genericName(item.getGenericName())
                .dosage(item.getDosage())
                .frequency(item.getFrequency())
                .duration(item.getDuration())
                .route(item.getRoute())
                .instructions(item.getInstructions())
                .quantity(item.getQuantity())
                .build();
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
                .milestones(plan.getMilestones().stream().map(this::mapMilestoneToDTO).collect(Collectors.toList()))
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

    private DischargeSummaryDTO mapDischargeSummaryToDTO(DischargeSummary ds) {
        return DischargeSummaryDTO.builder()
                .id(ds.getId())
                .patientId(ds.getPatient().getId())
                .patientName(ds.getPatient().getFullName())
                .patientMrn(ds.getPatient().getMedicalRecordNumber())
                .doctorId(ds.getDoctor().getId())
                .doctorName(ds.getDoctor().getFullName())
                .appointmentId(ds.getAppointment() != null ? ds.getAppointment().getId() : null)
                .summaryNumber(ds.getSummaryNumber())
                .admissionDate(ds.getAdmissionDate())
                .dischargeDate(ds.getDischargeDate())
                .admissionDiagnosis(ds.getAdmissionDiagnosis())
                .finalDiagnosis(ds.getFinalDiagnosis())
                .secondaryDiagnosis(ds.getSecondaryDiagnosis())
                .treatmentGiven(ds.getTreatmentGiven())
                .proceduresPerformed(ds.getProceduresPerformed())
                .investigationSummary(ds.getInvestigationSummary())
                .conditionAtAdmission(ds.getConditionAtAdmission())
                .conditionAtDischarge(ds.getConditionAtDischarge())
                .dischargeType(ds.getDischargeType())
                .followUpInstructions(ds.getFollowUpInstructions())
                .followUpDate(ds.getFollowUpDate())
                .medicationsOnDischarge(ds.getMedicationsOnDischarge())
                .dietaryInstructions(ds.getDietaryInstructions())
                .activityRestrictions(ds.getActivityRestrictions())
                .warningSigns(ds.getWarningSigns())
                .emergencyInstructions(ds.getEmergencyInstructions())
                .isFinalized(ds.getIsFinalized())
                .finalizedAt(ds.getFinalizedAt())
                .finalizedByName(ds.getFinalizedBy() != null ? ds.getFinalizedBy().getFullName() : null)
                .createdAt(ds.getCreatedAt())
                .updatedAt(ds.getUpdatedAt())
                .build();
    }

    private ExitSummaryDTO mapExitSummaryToDTO(ExitSummary es) {
        return ExitSummaryDTO.builder()
                .id(es.getId())
                .patientId(es.getPatient().getId())
                .patientName(es.getPatient().getFullName())
                .patientMrn(es.getPatient().getMedicalRecordNumber())
                .doctorId(es.getDoctor().getId())
                .doctorName(es.getDoctor().getFullName())
                .appointmentId(es.getAppointment() != null ? es.getAppointment().getId() : null)
                .summaryNumber(es.getSummaryNumber())
                .consultationDate(es.getConsultationDate())
                .diagnosis(es.getDiagnosis())
                .secondaryDiagnosis(es.getSecondaryDiagnosis())
                .treatmentGiven(es.getTreatmentGiven())
                .prescriptionSummary(es.getPrescriptionSummary())
                .labOrdersSummary(es.getLabOrdersSummary())
                .followUpDate(es.getFollowUpDate())
                .followUpInstructions(es.getFollowUpInstructions())
                .advice(es.getAdvice())
                .clinicalNotes(es.getClinicalNotes())
                .isFinalized(es.getIsFinalized())
                .finalizedAt(es.getFinalizedAt())
                .finalizedByName(es.getFinalizedBy() != null ? es.getFinalizedBy().getFullName() : null)
                .createdAt(es.getCreatedAt())
                .updatedAt(es.getUpdatedAt())
                .build();
    }

    private PatientDTO mapPatientToDTO(Patient patient) {
        return PatientDTO.builder()
                .id(patient.getId())
                .userId(patient.getUser().getId())
                .email(patient.getUser().getEmail())
                .phone(patient.getUser().getPhone())
                .firstName(patient.getFirstName())
                .lastName(patient.getLastName())
                .dateOfBirth(patient.getDateOfBirth())
                .gender(patient.getGender())
                .bloodGroup(patient.getBloodGroup())
                .medicalRecordNumber(patient.getMedicalRecordNumber())
                .address(patient.getAddress())
                .city(patient.getCity())
                .state(patient.getState())
                .postalCode(patient.getPostalCode())
                .allergies(patient.getAllergies())
                .chronicConditions(patient.getChronicConditions())
                .build();
    }

    private <T, R> PageResponse<R> buildPageResponse(Page<T> page, java.util.function.Function<T, R> mapper) {
        return PageResponse.<R>builder()
                .content(page.getContent().stream().map(mapper).collect(Collectors.toList()))
                .page(page.getNumber())
                .size(page.getSize())
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .first(page.isFirst())
                .last(page.isLast())
                .build();
    }
}
