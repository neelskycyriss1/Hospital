package com.hospital.api.controller;

import com.hospital.api.dto.appointment.AppointmentDTO;
import com.hospital.api.dto.common.ApiResponse;
import com.hospital.api.dto.common.PageResponse;
import com.hospital.api.dto.discharge.CreateDischargeSummaryRequest;
import com.hospital.api.dto.discharge.DischargeSummaryDTO;
import com.hospital.api.dto.exit.CreateExitSummaryRequest;
import com.hospital.api.dto.exit.ExitSummaryDTO;
import com.hospital.api.dto.patient.*;
import com.hospital.api.dto.prescription.*;
import com.hospital.api.dto.treatment.*;
import com.hospital.api.security.CurrentUser;
import com.hospital.api.security.UserPrincipal;
import com.hospital.api.dto.admin.ReassignPatientRequest;
import com.hospital.api.service.AdminService;
import com.hospital.api.service.DepartmentTreatmentPlanService;
import com.hospital.api.service.DoctorService;
import com.hospital.api.service.PatientMedicalRecordService;
import com.hospital.api.service.PatientCardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import com.hospital.api.dto.treatment.ActiveTreatmentStageSummaryDTO;
import com.hospital.api.dto.treatment.UpdateMilestoneRequest;
import com.hospital.api.entity.PatientAttachment;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/doctor/patients")
@RequiredArgsConstructor
@Tag(name = "Doctor Patient Management", description = "APIs for doctors to manage patient medical records")
public class PatientMedicalRecordController {

    private final PatientMedicalRecordService medicalRecordService;
    private final PatientCardService patientCardService;
    private final DoctorService doctorService;
    private final DepartmentTreatmentPlanService departmentTreatmentPlanService;
    private final com.hospital.api.service.AppointmentService appointmentService;
    private final AdminService adminService;

    // ==================== Patient List ====================

    @GetMapping
    @Operation(summary = "Get list of patients assigned to the doctor")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<PageResponse<PatientDTO>>> getMyPatients(
            @CurrentUser UserPrincipal currentUser,
            @RequestParam(required = false) String search,
            @PageableDefault(size = 20) Pageable pageable) {
        UUID doctorId = doctorService.getDoctorByUserId(currentUser.getId()).getId();
        PageResponse<PatientDTO> patients = medicalRecordService.getDoctorPatients(doctorId, search, pageable);
        return ResponseEntity.ok(ApiResponse.success(patients));
    }

    @GetMapping("/department")
    @Operation(summary = "Get all patients in the doctor's department")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<PageResponse<PatientDTO>>> getDepartmentPatients(
            @CurrentUser UserPrincipal currentUser,
            @RequestParam(required = false) String search,
            @PageableDefault(size = 20) Pageable pageable) {
        UUID departmentId = doctorService.getDoctorByUserId(currentUser.getId()).getDepartmentId();
        PageResponse<PatientDTO> patients = medicalRecordService.getDepartmentPatients(departmentId, search, pageable);
        return ResponseEntity.ok(ApiResponse.success(patients));
    }

    @PostMapping("/reassign")
    @Operation(summary = "Reassign a patient to another doctor in the same department (current user = from doctor)")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<Void>> reassignPatient(
            @CurrentUser UserPrincipal currentUser,
            @Valid @RequestBody DoctorReassignRequest request) {
        UUID fromDoctorId = doctorService.getDoctorByUserId(currentUser.getId()).getId();
        ReassignPatientRequest adminRequest = new ReassignPatientRequest();
        adminRequest.setPatientId(request.getPatientId());
        adminRequest.setFromDoctorId(fromDoctorId);
        adminRequest.setToDoctorId(request.getToDoctorId());
        adminRequest.setReason(request.getReason());
        adminRequest.setMoveUpcomingAppointments(request.getMoveUpcomingAppointments() != null ? request.getMoveUpcomingAppointments() : true);
        adminService.reassignPatient(adminRequest);
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    // ==================== 360 Degree Patient Profile ====================

    @GetMapping("/{patientId}/full-profile")
    @Operation(summary = "Get complete 360-degree patient profile")
    @PreAuthorize("hasRole('DOCTOR') or hasRole('ADMIN')") 
    public ResponseEntity<ApiResponse<PatientFullProfileDTO>> getPatientFullProfile(@PathVariable UUID patientId) {
        PatientFullProfileDTO profile = medicalRecordService.getPatientFullProfile(patientId);
        return ResponseEntity.ok(ApiResponse.success(profile));
    }

    @GetMapping("/{patientId}/patient-card")
    @Operation(summary = "Get saved patient card content (drawing/typed)")
    @PreAuthorize("hasRole('DOCTOR') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> getPatientCard(@PathVariable UUID patientId) {
        return ResponseEntity.ok(ApiResponse.success(patientCardService.getCardContent(patientId).orElse(null)));
    }

    @PutMapping("/{patientId}/patient-card")
    @Operation(summary = "Save patient card content (drawing/typed)")
    @PreAuthorize("hasRole('DOCTOR') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> savePatientCard(
            @PathVariable UUID patientId,
            @RequestBody PatientCardSaveRequest request) {
        patientCardService.saveCardContent(patientId, request.getContent() != null ? request.getContent() : "");
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    // ==================== Consultation History ====================

    @GetMapping("/{patientId}/consultations")
    @Operation(summary = "Get patient consultation history with all doctors")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<PageResponse<AppointmentDTO>>> getPatientConsultations(
            @PathVariable UUID patientId,
            @RequestParam(required = false, defaultValue = "all") String filter,
            @PageableDefault(size = 10, sort = "appointmentDate", direction = org.springframework.data.domain.Sort.Direction.DESC) Pageable pageable) {
        PageResponse<AppointmentDTO> consultations = medicalRecordService.getPatientConsultations(patientId, filter, pageable);
        return ResponseEntity.ok(ApiResponse.success(consultations));
    }

    // ==================== Patient Notes ====================

    @PostMapping("/notes")
    @Operation(summary = "Create a new patient note")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<PatientNoteDTO>> createNote(
            @CurrentUser UserPrincipal currentUser,
            @Valid @RequestBody CreatePatientNoteRequest request) {
        UUID doctorId = doctorService.getDoctorByUserId(currentUser.getId()).getId();
        PatientNoteDTO note = medicalRecordService.createNote(doctorId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Note created successfully", note));
    }

    @GetMapping("/{patientId}/notes")
    @Operation(summary = "Get all notes for a patient")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<PageResponse<PatientNoteDTO>>> getPatientNotes(
            @PathVariable UUID patientId,
            @PageableDefault(size = 20) Pageable pageable) {
        PageResponse<PatientNoteDTO> notes = medicalRecordService.getPatientNotes(patientId, pageable);
        return ResponseEntity.ok(ApiResponse.success(notes));
    }

    @PutMapping("/notes/{noteId}")
    @Operation(summary = "Update a patient note")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<PatientNoteDTO>> updateNote(
            @PathVariable UUID noteId,
            @Valid @RequestBody CreatePatientNoteRequest request) {
        PatientNoteDTO note = medicalRecordService.updateNote(noteId, request);
        return ResponseEntity.ok(ApiResponse.success("Note updated successfully", note));
    }

    @DeleteMapping("/notes/{noteId}")
    @Operation(summary = "Delete a patient note")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<Void>> deleteNote(@PathVariable UUID noteId) {
        medicalRecordService.deleteNote(noteId);
        return ResponseEntity.ok(ApiResponse.success("Note deleted successfully", null));
    }

    // ==================== Patient Attachments ====================

    @PostMapping(value = "/{patientId}/attachments", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload an attachment for a patient")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<PatientAttachmentDTO>> uploadAttachment(
            @CurrentUser UserPrincipal currentUser,
            @PathVariable UUID patientId,
            @RequestParam("file") MultipartFile file,
            @RequestParam("attachmentType") String attachmentType,
            @RequestParam(required = false) String title,
            @RequestParam(required = false) String description,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate reportDate,
            @RequestParam(required = false) UUID appointmentId) throws IOException {
        UUID doctorId = doctorService.getDoctorByUserId(currentUser.getId()).getId();
        PatientAttachmentDTO attachment = medicalRecordService.uploadAttachment(
                doctorId, patientId, file, attachmentType, title, description, category, reportDate, appointmentId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Attachment uploaded successfully", attachment));
    }

    @GetMapping("/{patientId}/attachments")
    @Operation(summary = "Get all attachments for a patient")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<PageResponse<PatientAttachmentDTO>>> getPatientAttachments(
            @PathVariable UUID patientId,
            @PageableDefault(size = 20) Pageable pageable) {
        PageResponse<PatientAttachmentDTO> attachments = medicalRecordService.getPatientAttachments(patientId, pageable);
        return ResponseEntity.ok(ApiResponse.success(attachments));
    }

    @GetMapping("/{patientId}/attachments/by-type/{type}")
    @Operation(summary = "Get attachments for a patient by type")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<List<PatientAttachmentDTO>>> getPatientAttachmentsByType(
            @PathVariable UUID patientId,
            @PathVariable String type) {
        List<PatientAttachmentDTO> attachments = medicalRecordService.getPatientAttachmentsByType(patientId, type);
        return ResponseEntity.ok(ApiResponse.success(attachments));
    }

    @DeleteMapping("/attachments/{attachmentId}")
    @Operation(summary = "Delete an attachment")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<Void>> deleteAttachment(@PathVariable UUID attachmentId) {
        medicalRecordService.deleteAttachment(attachmentId);
        return ResponseEntity.ok(ApiResponse.success("Attachment deleted successfully", null));
    }

    @GetMapping("/attachments/{attachmentId}/download")
    @Operation(summary = "Download an attachment")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<Resource> downloadAttachment(
            @CurrentUser UserPrincipal currentUser,
            @PathVariable UUID attachmentId) throws IOException {
        UUID doctorId = doctorService.getDoctorByUserId(currentUser.getId()).getId();
        PatientAttachment attachment = medicalRecordService.getAttachmentForDownload(attachmentId, doctorId);
        String storedPath = attachment.getFilePath();
        Path path = Paths.get(storedPath);
        if (!Files.exists(path)) {
            // Handle old records stored with leading slash URL-style path
            String cleaned = storedPath.startsWith("/") ? storedPath.substring(1) : storedPath;
            path = Paths.get(cleaned);
            if (!Files.exists(path)) {
                return ResponseEntity.notFound().build();
            }
        }
        Resource resource = new FileSystemResource(path);
        String filename = attachment.getOriginalFileName() != null ? attachment.getOriginalFileName() : attachment.getFileName();
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(attachment.getFileType() != null ? attachment.getFileType() : "application/octet-stream"))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename.replace("\"", "%22") + "\"")
                .body(resource);
    }

    // ==================== Prescriptions ====================

    @PostMapping("/prescriptions")
    @Operation(summary = "Create a new prescription")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<PrescriptionDTO>> createPrescription(
            @CurrentUser UserPrincipal currentUser,
            @Valid @RequestBody CreatePrescriptionRequest request) {
        UUID doctorId = doctorService.getDoctorByUserId(currentUser.getId()).getId();
        PrescriptionDTO prescription = medicalRecordService.createPrescription(doctorId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Prescription created successfully", prescription));
    }

    @GetMapping("/{patientId}/prescriptions")
    @Operation(summary = "Get all prescriptions for a patient")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<PageResponse<PrescriptionDTO>>> getPatientPrescriptions(
            @PathVariable UUID patientId,
            @PageableDefault(size = 20) Pageable pageable) {
        PageResponse<PrescriptionDTO> prescriptions = medicalRecordService.getPatientPrescriptions(patientId, pageable);
        return ResponseEntity.ok(ApiResponse.success(prescriptions));
    }

    @GetMapping("/prescriptions/{prescriptionId}")
    @Operation(summary = "Get a prescription by ID")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<PrescriptionDTO>> getPrescription(@PathVariable UUID prescriptionId) {
        PrescriptionDTO prescription = medicalRecordService.getPrescriptionById(prescriptionId);
        return ResponseEntity.ok(ApiResponse.success(prescription));
    }

    // ==================== Treatment Plans ====================

    @PostMapping("/treatment-plans")
    @Operation(summary = "Create a new treatment plan")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<TreatmentPlanDTO>> createTreatmentPlan(
            @CurrentUser UserPrincipal currentUser,
            @Valid @RequestBody CreateTreatmentPlanRequest request) {
        UUID doctorId = doctorService.getDoctorByUserId(currentUser.getId()).getId();
        TreatmentPlanDTO plan = medicalRecordService.createTreatmentPlan(doctorId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Treatment plan created successfully", plan));
    }

    @PostMapping("/treatment-plans/from-template")
    @Operation(summary = "Create a treatment plan from a department template")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<TreatmentPlanDTO>> createTreatmentPlanFromTemplate(
            @CurrentUser UserPrincipal currentUser,
            @RequestParam UUID templateId,
            @RequestParam UUID patientId,
            @RequestParam(required = false) UUID appointmentId) {
        UUID doctorId = doctorService.getDoctorByUserId(currentUser.getId()).getId();
        TreatmentPlanDTO plan = departmentTreatmentPlanService.createTreatmentPlanFromTemplate(
                doctorId, templateId, patientId, appointmentId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Treatment plan created from template", plan));
    }

    @GetMapping("/{patientId}/treatment-plans")
    @Operation(summary = "Get all treatment plans for a patient")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<PageResponse<TreatmentPlanDTO>>> getPatientTreatmentPlans(
            @PathVariable UUID patientId,
            @PageableDefault(size = 20) Pageable pageable) {
        PageResponse<TreatmentPlanDTO> plans = medicalRecordService.getPatientTreatmentPlans(patientId, pageable);
        return ResponseEntity.ok(ApiResponse.success(plans));
    }

    @PatchMapping("/treatment-plans/{planId}/status")
    @Operation(summary = "Update treatment plan status")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<TreatmentPlanDTO>> updateTreatmentPlanStatus(
            @PathVariable UUID planId,
            @RequestParam String status,
            @RequestParam(required = false) String progressNotes) {
        TreatmentPlanDTO plan = medicalRecordService.updateTreatmentPlanStatus(planId, status, progressNotes);
        return ResponseEntity.ok(ApiResponse.success("Treatment plan updated successfully", plan));
    }
    @GetMapping("/treatment-plans/{planId}")
    @Operation(summary = "Get treatment plan by ID")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<TreatmentPlanDTO>> getTreatmentPlanById(@PathVariable UUID planId) {
        TreatmentPlanDTO plan = medicalRecordService.getTreatmentPlanById(planId);
        return ResponseEntity.ok(ApiResponse.success(plan));
    }

    @PatchMapping("/treatment-plans/{planId}/milestones/{milestoneId}/complete")
    @Operation(summary = "Mark a stage/milestone as complete")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<TreatmentPlanDTO>> completeMilestone(
            @PathVariable UUID planId,
            @PathVariable UUID milestoneId) {
        TreatmentPlanDTO plan = medicalRecordService.completeMilestone(planId, milestoneId);
        return ResponseEntity.ok(ApiResponse.success("Stage marked complete", plan));
    }

    @PutMapping("/treatment-plans/{planId}/milestones/{milestoneId}")
    @Operation(summary = "Update a stage/milestone")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<TreatmentPlanDTO>> updateMilestone(
            @PathVariable UUID planId,
            @PathVariable UUID milestoneId,
            @Valid @RequestBody UpdateMilestoneRequest request) {
        TreatmentPlanDTO plan = medicalRecordService.updateMilestone(planId, milestoneId, request);
        return ResponseEntity.ok(ApiResponse.success("Stage updated", plan));
    }
        // ==================== Exit Summaries (Outpatient) ====================

    @PostMapping("/exit-summaries")
    @Operation(summary = "Create an exit summary for outpatient consultation")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<ExitSummaryDTO>> createExitSummary(
            @CurrentUser UserPrincipal currentUser,
            @Valid @RequestBody CreateExitSummaryRequest request) {
        UUID doctorId = doctorService.getDoctorByUserId(currentUser.getId()).getId();
        ExitSummaryDTO summary = medicalRecordService.createExitSummary(doctorId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Exit summary created successfully", summary));
    }

    @GetMapping("/exit-summaries/{summaryId}")
    @Operation(summary = "Get exit summary by ID")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<ExitSummaryDTO>> getExitSummary(@PathVariable UUID summaryId) {
        ExitSummaryDTO summary = medicalRecordService.getExitSummaryById(summaryId);
        return ResponseEntity.ok(ApiResponse.success(summary));
    }

    @GetMapping("/{patientId}/exit-summaries")
    @Operation(summary = "Get all exit summaries for a patient")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<List<ExitSummaryDTO>>> getPatientExitSummaries(@PathVariable UUID patientId) {
        List<ExitSummaryDTO> summaries = medicalRecordService.getPatientExitSummaries(patientId);
        return ResponseEntity.ok(ApiResponse.success(summaries));
    }

    // ==================== Discharge Summaries ====================

    @PostMapping("/discharge-summaries")
    @Operation(summary = "Create a new discharge summary")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<DischargeSummaryDTO>> createDischargeSummary(
            @CurrentUser UserPrincipal currentUser,
            @Valid @RequestBody CreateDischargeSummaryRequest request) {
        UUID doctorId = doctorService.getDoctorByUserId(currentUser.getId()).getId();
        DischargeSummaryDTO summary = medicalRecordService.createDischargeSummary(doctorId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Discharge summary created successfully", summary));
    }

    @GetMapping("/{patientId}/discharge-summaries")
    @Operation(summary = "Get all discharge summaries for a patient")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<List<DischargeSummaryDTO>>> getPatientDischargeSummaries(
            @PathVariable UUID patientId) {
        List<DischargeSummaryDTO> summaries = medicalRecordService.getPatientDischargeSummaries(patientId);
        return ResponseEntity.ok(ApiResponse.success(summaries));
    }

    @PostMapping("/discharge-summaries/{summaryId}/finalize")
    @Operation(summary = "Finalize a discharge summary")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<DischargeSummaryDTO>> finalizeDischargeSummary(
            @CurrentUser UserPrincipal currentUser,
            @PathVariable UUID summaryId) {
        UUID doctorId = doctorService.getDoctorByUserId(currentUser.getId()).getId();
        DischargeSummaryDTO summary = medicalRecordService.finalizeDischargeSummary(summaryId, doctorId);
        return ResponseEntity.ok(ApiResponse.success("Discharge summary finalized successfully", summary));
    }

    @GetMapping("/follow-up/suggest")
    @Operation(summary = "Suggest next available follow-up slot for the current doctor")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<java.util.Map<String, Object>>> suggestFollowUp(
            @CurrentUser UserPrincipal currentUser,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startFrom) {
        UUID doctorId = doctorService.getDoctorByUserId(currentUser.getId()).getId();
        java.util.Map<String, Object> suggestion = appointmentService.suggestFollowUpSlot(doctorId, startFrom);
        return ResponseEntity.ok(ApiResponse.success(suggestion));
    }

    @PostMapping("/follow-up/book")
    @Operation(summary = "Book a follow-up appointment")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<AppointmentDTO>> bookFollowUp(
            @CurrentUser UserPrincipal currentUser,
            @RequestBody java.util.Map<String, String> request) {
        UUID doctorId = doctorService.getDoctorByUserId(currentUser.getId()).getId();
        UUID patientId = UUID.fromString(request.get("patientId"));
        LocalDate date = LocalDate.parse(request.get("date"));
        java.time.LocalTime startTime = java.time.LocalTime.parse(request.get("startTime"));
        String reason = request.getOrDefault("reason", "Follow-up appointment");
        AppointmentDTO appointment = appointmentService.scheduleFollowUpAppointment(
            doctorId, patientId, null, date, startTime, reason);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Follow-up appointment booked", appointment));
    }
}
