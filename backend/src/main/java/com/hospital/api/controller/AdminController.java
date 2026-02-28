package com.hospital.api.controller;

import com.hospital.api.dto.admin.*;
import com.hospital.api.dto.common.ApiResponse;
import com.hospital.api.dto.department.DepartmentDTO;
import com.hospital.api.dto.doctor.DoctorDTO;
import com.hospital.api.dto.patient.PatientDTO;
import com.hospital.api.dto.reassignment.CaseReassignmentDTO;
import com.hospital.api.service.AdminService;
import com.hospital.api.service.AdminReportService;
import com.hospital.api.service.AdminBulkUploadService;
import com.hospital.api.service.CaseReassignmentService;
import com.hospital.api.service.AnalyticsService;
import com.hospital.api.service.FinancialReportService;
import com.hospital.api.service.HospitalSettingsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import com.hospital.api.dto.admin.ActiveTreatmentPlanOverviewDTO;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin", description = "Admin management APIs")
public class AdminController {

    private final AdminService adminService;
    private final AdminReportService adminReportService;
    private final AdminBulkUploadService adminBulkUploadService;
    private final AnalyticsService analyticsService;
    private final FinancialReportService financialReportService;
    private final HospitalSettingsService hospitalSettingsService;
    private final CaseReassignmentService caseReassignmentService;

    @GetMapping("/case-reassignments")
    @Operation(summary = "List all active case reassignments (referrals between doctors)")
    public ResponseEntity<ApiResponse<List<CaseReassignmentDTO>>> getActiveCaseReassignments() {
        List<CaseReassignmentDTO> list = caseReassignmentService.getAllActiveReassignments();
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @PostMapping("/reassign-patient")
     @Operation(summary = "Reassign patient from one doctor to another")
    public ResponseEntity<ApiResponse<Void>> reassignPatient(
            @Valid @RequestBody ReassignPatientRequest request) {
        adminService.reassignPatient(request);
        return ResponseEntity.ok(ApiResponse.success("Patient reassigned successfully", null));
    }

    // ==================== DEPARTMENT MANAGEMENT ====================

    @PostMapping("/departments")
    @Operation(summary = "Create a new department")
    public ResponseEntity<ApiResponse<DepartmentDTO>> createDepartment(
            @Valid @RequestBody CreateDepartmentRequest request) {
        DepartmentDTO department = adminService.createDepartment(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Department created successfully", department));
    }

    @PutMapping("/departments/{id}")
    @Operation(summary = "Update a department")
    public ResponseEntity<ApiResponse<DepartmentDTO>> updateDepartment(
            @PathVariable UUID id,
            @Valid @RequestBody CreateDepartmentRequest request) {
        DepartmentDTO department = adminService.updateDepartment(id, request);
        return ResponseEntity.ok(ApiResponse.success("Department updated successfully", department));
    }

    @DeleteMapping("/departments/{id}")
    @Operation(summary = "Delete a department")
    public ResponseEntity<ApiResponse<Void>> deleteDepartment(@PathVariable UUID id) {
        adminService.deleteDepartment(id);
        return ResponseEntity.ok(ApiResponse.success("Department deleted successfully", null));
    }

    // ==================== DOCTOR MANAGEMENT ====================

    @PostMapping("/doctors")
    @Operation(summary = "Create a new doctor")
    public ResponseEntity<ApiResponse<DoctorDTO>> createDoctor(
            @Valid @RequestBody CreateDoctorRequest request) {
        DoctorDTO doctor = adminService.createDoctor(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Doctor created successfully. Default password: doctor@123", doctor));
    }

    @PutMapping("/doctors/{id}")
    @Operation(summary = "Update a doctor")
    public ResponseEntity<ApiResponse<DoctorDTO>> updateDoctor(
            @PathVariable UUID id,
            @Valid @RequestBody CreateDoctorRequest request) {
        DoctorDTO doctor = adminService.updateDoctor(id, request);
        return ResponseEntity.ok(ApiResponse.success("Doctor updated successfully", doctor));
    }

    @DeleteMapping("/doctors/{id}")
    @Operation(summary = "Delete a doctor")
    public ResponseEntity<ApiResponse<Void>> deleteDoctor(@PathVariable UUID id) {
        adminService.deleteDoctor(id);
        return ResponseEntity.ok(ApiResponse.success("Doctor deleted successfully", null));
    }

    @PatchMapping("/doctors/{id}/chief")
    @Operation(summary = "Assign or remove chief doctor role")
    public ResponseEntity<ApiResponse<DoctorDTO>> assignChiefDoctor(
            @PathVariable UUID id,
            @RequestParam boolean isChief) {
        DoctorDTO doctor = adminService.assignChiefDoctor(id, isChief);
        String message = isChief ? "Chief doctor role assigned" : "Chief doctor role removed";
        return ResponseEntity.ok(ApiResponse.success(message, doctor));
    }

    // ==================== STAFF MANAGEMENT ====================

    @PostMapping("/staff")
    @Operation(summary = "Create a new staff member (Lab Technician or Admin)")
    public ResponseEntity<ApiResponse<Void>> createStaff(
            @Valid @RequestBody CreateStaffRequest request) {
        adminService.createStaff(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Staff created successfully", null));
    }

    @DeleteMapping("/staff/{userId}")
    @Operation(summary = "Delete a staff member")
    public ResponseEntity<ApiResponse<Void>> deleteStaff(@PathVariable UUID userId) {
        adminService.deleteStaff(userId);
        return ResponseEntity.ok(ApiResponse.success("Staff deleted successfully", null));
    }

    @GetMapping("/lab-technicians")
    @Operation(summary = "Get all lab technicians")
    public ResponseEntity<ApiResponse<List<StaffDTO>>> getAllLabTechnicians() {
        List<StaffDTO> technicians = adminService.getAllLabTechnicians();
        return ResponseEntity.ok(ApiResponse.success(technicians));
    }

    @GetMapping("/admins")
    @Operation(summary = "Get all admin staff")
    public ResponseEntity<ApiResponse<List<StaffDTO>>> getAllAdmins() {
        List<StaffDTO> admins = adminService.getAllAdmins();
        return ResponseEntity.ok(ApiResponse.success(admins));
    }

    // ==================== USER MANAGEMENT ====================

    @PatchMapping("/users/{userId}")
    @Operation(summary = "Update user details (email, phone, password, status)")
    public ResponseEntity<ApiResponse<Void>> updateUser(
            @PathVariable UUID userId,
            @Valid @RequestBody UpdateUserRequest request) {
        adminService.updateUser(userId, request);
        return ResponseEntity.ok(ApiResponse.success("User updated successfully", null));
    }

    @PostMapping("/users/{userId}/reset-password")
    @Operation(summary = "Reset user password")
    public ResponseEntity<ApiResponse<Void>> resetPassword(
            @PathVariable UUID userId,
            @RequestBody Map<String, String> request) {
        String newPassword = request.get("password");
        if (newPassword == null || newPassword.length() < 8) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Password must be at least 8 characters"));
        }
        adminService.resetPassword(userId, newPassword);
        return ResponseEntity.ok(ApiResponse.success("Password reset successfully", null));
    }

    // ==================== PATIENT MANAGEMENT ====================

    @GetMapping("/patients")
    @Operation(summary = "Get all patients")
    public ResponseEntity<ApiResponse<List<PatientDTO>>> getAllPatients() {
        List<PatientDTO> patients = adminService.getAllPatients();
        return ResponseEntity.ok(ApiResponse.success(patients));
    }

    @DeleteMapping("/patients/{id}")
    @Operation(summary = "Delete a patient")
    public ResponseEntity<ApiResponse<Void>> deletePatient(@PathVariable UUID id) {
        adminService.deletePatient(id);
        return ResponseEntity.ok(ApiResponse.success("Patient deleted successfully", null));
    }

    // ==================== CHIEF COMPLAINTS MANAGEMENT ====================

    @GetMapping("/chief-complaints")
    @Operation(summary = "Get all chief complaints")
    public ResponseEntity<ApiResponse<List<ChiefComplaintDTO>>> getAllChiefComplaints() {
        List<ChiefComplaintDTO> complaints = adminService.getAllChiefComplaints();
        return ResponseEntity.ok(ApiResponse.success(complaints));
    }

    @PostMapping("/chief-complaints")
    @Operation(summary = "Create a new chief complaint")
    public ResponseEntity<ApiResponse<ChiefComplaintDTO>> createChiefComplaint(
            @Valid @RequestBody CreateChiefComplaintRequest request) {
        ChiefComplaintDTO complaint = adminService.createChiefComplaint(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Chief complaint created successfully", complaint));
    }

    @PutMapping("/chief-complaints/{id}")
    @Operation(summary = "Update a chief complaint")
    public ResponseEntity<ApiResponse<ChiefComplaintDTO>> updateChiefComplaint(
            @PathVariable UUID id,
            @Valid @RequestBody CreateChiefComplaintRequest request) {
        ChiefComplaintDTO complaint = adminService.updateChiefComplaint(id, request);
        return ResponseEntity.ok(ApiResponse.success("Chief complaint updated successfully", complaint));
    }

    @DeleteMapping("/chief-complaints/{id}")
    @Operation(summary = "Delete a chief complaint")
    public ResponseEntity<ApiResponse<Void>> deleteChiefComplaint(@PathVariable UUID id) {
        adminService.deleteChiefComplaint(id);
        return ResponseEntity.ok(ApiResponse.success("Chief complaint deleted successfully", null));
    }

    // ==================== LAB TEST TYPES MANAGEMENT ====================

    @GetMapping("/lab-test-types")
    @Operation(summary = "Get all lab test types")
    public ResponseEntity<ApiResponse<List<LabTestTypeDTO>>> getAllLabTestTypes() {
        List<LabTestTypeDTO> testTypes = adminService.getAllLabTestTypes();
        return ResponseEntity.ok(ApiResponse.success(testTypes));
    }

    @PostMapping("/lab-test-types")
    @Operation(summary = "Create a new lab test type")
    public ResponseEntity<ApiResponse<LabTestTypeDTO>> createLabTestType(
            @Valid @RequestBody CreateLabTestTypeRequest request) {
        LabTestTypeDTO testType = adminService.createLabTestType(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Lab test type created successfully", testType));
    }

    @PutMapping("/lab-test-types/{id}")
    @Operation(summary = "Update a lab test type")
    public ResponseEntity<ApiResponse<LabTestTypeDTO>> updateLabTestType(
            @PathVariable UUID id,
            @Valid @RequestBody CreateLabTestTypeRequest request) {
        LabTestTypeDTO testType = adminService.updateLabTestType(id, request);
        return ResponseEntity.ok(ApiResponse.success("Lab test type updated successfully", testType));
    }

    @DeleteMapping("/lab-test-types/{id}")
    @Operation(summary = "Delete a lab test type")
    public ResponseEntity<ApiResponse<Void>> deleteLabTestType(@PathVariable UUID id) {
        adminService.deleteLabTestType(id);
        return ResponseEntity.ok(ApiResponse.success("Lab test type deleted successfully", null));
    }

    // ==================== DOCTOR AVAILABILITY MANAGEMENT ====================

    @GetMapping("/doctors/{doctorId}/availability")
    @Operation(summary = "Get doctor availability schedule")
    public ResponseEntity<ApiResponse<List<DoctorAvailabilityDTO>>> getDoctorAvailability(
            @PathVariable UUID doctorId) {
        List<DoctorAvailabilityDTO> availability = adminService.getDoctorAvailability(doctorId);
        return ResponseEntity.ok(ApiResponse.success(availability));
    }

    @PostMapping("/doctors/{doctorId}/availability")
    @Operation(summary = "Add doctor availability schedule")
    public ResponseEntity<ApiResponse<DoctorAvailabilityDTO>> createDoctorAvailability(
            @PathVariable UUID doctorId,
            @Valid @RequestBody CreateDoctorAvailabilityRequest request) {
        request.setDoctorId(doctorId);
        DoctorAvailabilityDTO availability = adminService.createDoctorAvailability(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Availability added successfully", availability));
    }

    @PutMapping("/availability/{id}")
    @Operation(summary = "Update doctor availability schedule")
    public ResponseEntity<ApiResponse<DoctorAvailabilityDTO>> updateDoctorAvailability(
            @PathVariable UUID id,
            @Valid @RequestBody CreateDoctorAvailabilityRequest request) {
        DoctorAvailabilityDTO availability = adminService.updateDoctorAvailability(id, request);
        return ResponseEntity.ok(ApiResponse.success("Availability updated successfully", availability));
    }

    @DeleteMapping("/availability/{id}")
    @Operation(summary = "Delete doctor availability schedule")
    public ResponseEntity<ApiResponse<Void>> deleteDoctorAvailability(@PathVariable UUID id) {
        adminService.deleteDoctorAvailability(id);
        return ResponseEntity.ok(ApiResponse.success("Availability deleted successfully", null));
    }

    // ==================== ANALYTICS & DASHBOARD ====================

    @GetMapping("/analytics/dashboard")
    @Operation(summary = "Get analytics dashboard data")
    public ResponseEntity<ApiResponse<AnalyticsDashboardDTO>> getDashboardAnalytics() {
        AnalyticsDashboardDTO analytics = analyticsService.getDashboardAnalytics();
        return ResponseEntity.ok(ApiResponse.success(analytics));
    }

    // ==================== FINANCIAL REPORTS ====================

    @GetMapping("/reports/financial")
    @Operation(summary = "Get financial report for a date range")
    public ResponseEntity<ApiResponse<FinancialReportDTO>> getFinancialReport(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        FinancialReportDTO report = financialReportService.getFinancialReport(startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success(report));
    }

    // ==================== HOSPITAL SETTINGS ====================

    @GetMapping("/settings")
    @Operation(summary = "Get all hospital settings")
    public ResponseEntity<ApiResponse<List<HospitalSettingsDTO>>> getAllSettings() {
        List<HospitalSettingsDTO> settings = hospitalSettingsService.getAllSettings();
        return ResponseEntity.ok(ApiResponse.success(settings));
    }

    @GetMapping("/settings/category/{category}")
    @Operation(summary = "Get settings by category")
    public ResponseEntity<ApiResponse<List<HospitalSettingsDTO>>> getSettingsByCategory(
            @PathVariable String category) {
        List<HospitalSettingsDTO> settings = hospitalSettingsService.getSettingsByCategory(category.toUpperCase());
        return ResponseEntity.ok(ApiResponse.success(settings));
    }

    @GetMapping("/settings/{key}")
    @Operation(summary = "Get a specific setting by key")
    public ResponseEntity<ApiResponse<HospitalSettingsDTO>> getSetting(@PathVariable String key) {
        HospitalSettingsDTO setting = hospitalSettingsService.getSetting(key);
        return ResponseEntity.ok(ApiResponse.success(setting));
    }

    @PutMapping("/settings")
    @Operation(summary = "Update a setting")
    public ResponseEntity<ApiResponse<HospitalSettingsDTO>> updateSetting(
            @Valid @RequestBody UpdateSettingRequest request) {
        HospitalSettingsDTO setting = hospitalSettingsService.updateSetting(request);
        return ResponseEntity.ok(ApiResponse.success("Setting updated successfully", setting));
    }

    @PutMapping("/settings/batch")
    @Operation(summary = "Update multiple settings at once")
    public ResponseEntity<ApiResponse<List<HospitalSettingsDTO>>> updateSettings(
            @Valid @RequestBody List<UpdateSettingRequest> requests) {
        List<HospitalSettingsDTO> settings = hospitalSettingsService.updateSettings(requests);
        return ResponseEntity.ok(ApiResponse.success("Settings updated successfully", settings));
    }

    @PostMapping("/settings")
    @Operation(summary = "Create a new setting")
    public ResponseEntity<ApiResponse<HospitalSettingsDTO>> createSetting(
            @Valid @RequestBody HospitalSettingsDTO request) {
        HospitalSettingsDTO setting = hospitalSettingsService.createSetting(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Setting created successfully", setting));
    }

    @DeleteMapping("/settings/{id}")
    @Operation(summary = "Delete a setting")
    public ResponseEntity<ApiResponse<Void>> deleteSetting(@PathVariable UUID id) {
        hospitalSettingsService.deleteSetting(id);
        return ResponseEntity.ok(ApiResponse.success("Setting deleted successfully", null));
    }

    // ==================== TREATMENT TEMPLATE MANAGEMENT ====================

    @GetMapping("/treatment-templates")
    @Operation(summary = "Get all treatment templates")
    public ResponseEntity<ApiResponse<List<TreatmentTemplateDTO>>> getAllTreatmentTemplates() {
        List<TreatmentTemplateDTO> templates = adminService.getAllTreatmentTemplates();
        return ResponseEntity.ok(ApiResponse.success(templates));
    }

    @GetMapping("/treatment-templates/department/{departmentId}")
    @Operation(summary = "Get treatment templates by department")
    public ResponseEntity<ApiResponse<List<TreatmentTemplateDTO>>> getTreatmentTemplatesByDepartment(
            @PathVariable UUID departmentId) {
        List<TreatmentTemplateDTO> templates = adminService.getTreatmentTemplatesByDepartment(departmentId);
        return ResponseEntity.ok(ApiResponse.success(templates));
    }

    @PostMapping("/treatment-templates")
    @Operation(summary = "Create a new treatment template")
    public ResponseEntity<ApiResponse<TreatmentTemplateDTO>> createTreatmentTemplate(
            @Valid @RequestBody CreateTreatmentTemplateRequest request) {
        TreatmentTemplateDTO template = adminService.createTreatmentTemplate(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Treatment template created successfully", template));
    }

    @PutMapping("/treatment-templates/{id}")
    @Operation(summary = "Update a treatment template")
    public ResponseEntity<ApiResponse<TreatmentTemplateDTO>> updateTreatmentTemplate(
            @PathVariable UUID id,
            @Valid @RequestBody CreateTreatmentTemplateRequest request) {
        TreatmentTemplateDTO template = adminService.updateTreatmentTemplate(id, request);
        return ResponseEntity.ok(ApiResponse.success("Treatment template updated successfully", template));
    }

    @DeleteMapping("/treatment-templates/{id}")
    @Operation(summary = "Delete a treatment template")
    public ResponseEntity<ApiResponse<Void>> deleteTreatmentTemplate(@PathVariable UUID id) {
        adminService.deleteTreatmentTemplate(id);
        return ResponseEntity.ok(ApiResponse.success("Treatment template deleted successfully", null));
    }
    @GetMapping("/treatment-plans/overview")
    @Operation(summary = "Get all active treatment plans with current stage (admin)")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<ActiveTreatmentPlanOverviewDTO>>> getActiveTreatmentPlansOverview() {
        List<ActiveTreatmentPlanOverviewDTO> list = adminService.getActiveTreatmentPlansOverview();
        return ResponseEntity.ok(ApiResponse.success(list));
    }
    // ==================== ROLE MANAGEMENT ====================

    @GetMapping("/roles")
    @Operation(summary = "Get all roles with user counts")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getAllRoles() {
        List<Map<String, Object>> roles = adminService.getRolesWithCounts();
        return ResponseEntity.ok(ApiResponse.success(roles));
    }

    @GetMapping("/roles/{role}/users")
    @Operation(summary = "Get all users in a specific role")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getUsersByRole(@PathVariable String role) {
        List<Map<String, Object>> users = adminService.getUsersByRole(role);
        return ResponseEntity.ok(ApiResponse.success(users));
    }

    @PatchMapping("/roles/{userId}/change")
    @Operation(summary = "Change a user's role")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> changeUserRole(
            @PathVariable UUID userId,
            @RequestBody Map<String, String> request) {
        String newRole = request.get("role");
        adminService.changeUserRole(userId, newRole);
        return ResponseEntity.ok(ApiResponse.success("User role updated successfully", null));
    }

    @PutMapping("/roles/{roleName}")
    @Operation(summary = "Update role display name and description")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> updateRoleConfig(
            @PathVariable String roleName,
            @RequestBody Map<String, String> request) {
        adminService.updateRoleConfig(roleName, request.get("displayName"), request.get("description"));
        return ResponseEntity.ok(ApiResponse.success("Role updated successfully", null));
    }

    // ==================== PATIENT EDIT ====================

    @PutMapping("/patients/{id}")
    @Operation(summary = "Update a patient's details")
    public ResponseEntity<ApiResponse<PatientDTO>> updatePatient(
            @PathVariable UUID id,
            @Valid @RequestBody UpdatePatientRequest request) {
        PatientDTO patient = adminService.updatePatient(id, request);
        return ResponseEntity.ok(ApiResponse.success("Patient updated successfully", patient));
    }

    // ==================== PATIENT REPORTS ====================

    @PostMapping("/patients/report")
    @Operation(summary = "Advanced patient search/report with filters")
    public ResponseEntity<ApiResponse<List<PatientDTO>>> getPatientReport(
            @RequestBody AdminPatientReportRequest request) {
        List<PatientDTO> patients = adminReportService.searchPatients(request);
        return ResponseEntity.ok(ApiResponse.success(patients));
    }

    // ==================== BULK UPLOAD ====================

    @PostMapping("/patients/bulk")
    @Operation(summary = "Bulk upload patients from CSV file")
    public ResponseEntity<ApiResponse<Map<String, Object>>> bulkUploadPatients(
            @RequestParam("file") MultipartFile file) {
        Map<String, Object> result = adminBulkUploadService.bulkUploadPatients(file);
        return ResponseEntity.ok(ApiResponse.success("Bulk upload completed", result));
    }

    @GetMapping("/patients/bulk/template")
    @Operation(summary = "Get CSV template for bulk patient upload")
    public ResponseEntity<byte[]> getBulkUploadTemplate() {
        String csv = "firstName,lastName,email,phone,dateOfBirth,gender,bloodGroup,address,city,state,postalCode,emergencyContactName,emergencyContactPhone\n" +
                     "John,Doe,john@example.com,9876543210,1990-01-15,MALE,O+,123 Main St,Mumbai,Maharashtra,400001,Jane Doe,9876543211\n";
        return ResponseEntity.ok()
                .header("Content-Type", "text/csv")
                .header("Content-Disposition", "attachment; filename=patient_upload_template.csv")
                .body(csv.getBytes());
    }
}
