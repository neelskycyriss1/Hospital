package com.hospital.api.service;

import com.hospital.api.dto.admin.*;
import com.hospital.api.dto.department.DepartmentDTO;
import com.hospital.api.dto.doctor.DoctorDTO;
import com.hospital.api.dto.patient.PatientDTO;
import com.hospital.api.entity.*;
import com.hospital.api.enums.AppointmentStatus;
import com.hospital.api.enums.UserRole;
import com.hospital.api.exception.BadRequestException;
import com.hospital.api.exception.ResourceNotFoundException;
import com.hospital.api.repository.*;
import com.hospital.api.enums.DayOfWeek;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.hospital.api.dto.admin.ActiveTreatmentPlanOverviewDTO;
import com.hospital.api.entity.TreatmentPlanMilestone;
import java.util.Comparator;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AdminService {
    private final DoctorPatientAssignmentRepository doctorPatientAssignmentRepository;
    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final com.hospital.api.service.DepartmentService departmentService;
    private final HospitalSettingsRepository hospitalSettingsRepository;
    private final LabTechnicianRepository labTechnicianRepository;
    private final AdminRepository adminRepository;
    private final ChiefComplaintRepository chiefComplaintRepository;
    private final LabTestTypeRepository labTestTypeRepository;
    private final DoctorAvailabilityRepository doctorAvailabilityRepository;
    private final DepartmentTreatmentTemplateRepository treatmentTemplateRepository;
    private final PasswordEncoder passwordEncoder;
    private final TreatmentPlanRepository treatmentPlanRepository;
    // ==================== PATIENT REASSIGNMENT ====================
    
    @Transactional
    public void reassignPatient(ReassignPatientRequest request) {
        if (request.getFromDoctorId().equals(request.getToDoctorId())) {
            throw new BadRequestException("From and to doctors must be different");
        }

        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "id", request.getPatientId()));

        Doctor fromDoctor = doctorRepository.findById(request.getFromDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "id", request.getFromDoctorId()));

        Doctor toDoctor = doctorRepository.findById(request.getToDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "id", request.getToDoctorId()));

        if (Boolean.FALSE.equals(toDoctor.getIsAvailable())) {
            throw new BadRequestException("Target doctor is not available");
        }

        // 1) Deactivate existing assignment from fromDoctor → patient (if exists)
        doctorPatientAssignmentRepository.findByDoctorIdAndPatientId(fromDoctor.getId(), patient.getId())
                .ifPresent(a -> {
                    a.setIsActive(false);
                    a.setLastVisitDate(java.time.LocalDate.now());
                    if (request.getReason() != null && !request.getReason().isBlank()) {
                        String existingNotes = a.getNotes() == null ? "" : a.getNotes() + "\n";
                        a.setNotes(existingNotes + "Reassigned to doctor "
                                + toDoctor.getFullName() + ": " + request.getReason());
                    }
                    doctorPatientAssignmentRepository.save(a);
                });

        // 2) Ensure assignment for toDoctor → patient
        doctorPatientAssignmentRepository.findByDoctorIdAndPatientId(toDoctor.getId(), patient.getId())
                .ifPresentOrElse(a -> {
                    a.setIsActive(true);
                    a.setLastVisitDate(java.time.LocalDate.now());
                    doctorPatientAssignmentRepository.save(a);
                }, () -> {
                    DoctorPatientAssignment assignment = DoctorPatientAssignment.builder()
                            .doctor(toDoctor)
                            .patient(patient)
                            .assignmentType("REASSIGNED")
                            .isActive(true)
                            .assignedDate(java.time.LocalDate.now())
                            .lastVisitDate(java.time.LocalDate.now())
                            .notes(request.getReason())
                            .build();
                    doctorPatientAssignmentRepository.save(assignment);
                });

        // 3) Optionally move upcoming appointments
        if (Boolean.TRUE.equals(request.getMoveUpcomingAppointments())) {
            java.time.LocalDate today = java.time.LocalDate.now();
            java.util.List<AppointmentStatus> statuses = java.util.List.of(
                    AppointmentStatus.SCHEDULED  // CHANGE FROM CONFIRMED TO SCHEDULED
            );

            java.util.List<Appointment> upcoming =
                    appointmentRepository.findUpcomingByPatientId(patient.getId(), statuses).stream()
                            .filter(a -> a.getDoctor().getId().equals(fromDoctor.getId())
                                    && !a.getAppointmentDate().isBefore(today))
                            .toList();

            for (Appointment appointment : upcoming) {
                appointment.setDoctor(toDoctor);
                appointmentRepository.save(appointment);
            }
        }
        
        log.info("Reassigned patient {} from doctor {} to doctor {}", 
                patient.getId(), fromDoctor.getId(), toDoctor.getId());
    }

    // ==================== DEPARTMENT MANAGEMENT ====================
    
    @Transactional
    public DepartmentDTO createDepartment(CreateDepartmentRequest request) {
        Department department = Department.builder()
                .name(request.getName())
                .description(request.getDescription())
                .floorNumber(request.getFloorNumber())
                .isActive(true)
                .build();
        
        department = departmentRepository.save(department);
        log.info("Created department: {}", department.getName());
        return mapDepartmentToDTO(department);
    }

    @Transactional
    public DepartmentDTO updateDepartment(UUID id, CreateDepartmentRequest request) {
        Department department = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
        
        department.setName(request.getName());
        department.setDescription(request.getDescription());
        department.setFloorNumber(request.getFloorNumber());
        
        department = departmentRepository.save(department);
        log.info("Updated department: {}", department.getName());
        return mapDepartmentToDTO(department);
    }

    @Transactional
    public void deleteDepartment(UUID id) {
        Department department = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
        
        // Soft delete by setting isActive to false
        department.setIsActive(false);
        departmentRepository.save(department);
        departmentService.evictDepartmentsCache();
        log.info("Deleted department: {}", department.getName());
    }

    // ==================== DOCTOR MANAGEMENT ====================

    @Transactional
    public DoctorDTO createDoctor(CreateDoctorRequest request) {
        // Check if email or phone already exists
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email is already registered");
        }
        if (userRepository.existsByPhone(request.getPhone())) {
            throw new BadRequestException("Phone number is already registered");
        }

        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department not found"));

        // Create user account with default password
        String defaultPassword = "doctor@123";
        User user = User.builder()
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(defaultPassword))
                .phone(request.getPhone())
                .role(UserRole.DOCTOR)
                .isActive(true)
                .build();
        user = userRepository.save(user);

        // Create doctor profile
        Doctor doctor = Doctor.builder()
                .user(user)
                .department(department)
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .specialization(request.getSpecialization())
                .qualification(request.getQualification())
                .licenseNumber(request.getLicenseNumber())
                .yearsOfExperience(request.getYearsOfExperience())
                .consultationFee(request.getConsultationFee())
                .bio(request.getBio())
                .maxPatientsPerDay(request.getMaxPatientsPerDay() != null ? request.getMaxPatientsPerDay() : 30)
                .avgConsultationTimeMinutes(request.getAvgConsultationTimeMinutes() != null ? request.getAvgConsultationTimeMinutes() : 15)
                .isChief(request.getIsChief() != null ? request.getIsChief() : false)
                .isAvailable(true)
                .build();
        
        doctor = doctorRepository.save(doctor);
        log.info("Created doctor: {} {} (Default password: {})", doctor.getFirstName(), doctor.getLastName(), defaultPassword);
        return mapDoctorToDTO(doctor);
    }

    @Transactional
    public DoctorDTO updateDoctor(UUID id, CreateDoctorRequest request) {
        Doctor doctor = doctorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));

        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department not found"));

        doctor.setDepartment(department);
        doctor.setFirstName(request.getFirstName());
        doctor.setLastName(request.getLastName());
        doctor.setSpecialization(request.getSpecialization());
        doctor.setQualification(request.getQualification());
        doctor.setLicenseNumber(request.getLicenseNumber());
        doctor.setYearsOfExperience(request.getYearsOfExperience());
        doctor.setConsultationFee(request.getConsultationFee());
        doctor.setBio(request.getBio());
        if (request.getMaxPatientsPerDay() != null) {
            doctor.setMaxPatientsPerDay(request.getMaxPatientsPerDay());
        }
        if (request.getAvgConsultationTimeMinutes() != null) {
            doctor.setAvgConsultationTimeMinutes(request.getAvgConsultationTimeMinutes());
        }
        if (request.getIsChief() != null) {
            doctor.setIsChief(request.getIsChief());
        }

        // Update user phone/email if provided
        User user = doctor.getUser();
        if (request.getEmail() != null && !request.getEmail().equals(user.getEmail())) {
            if (userRepository.existsByEmail(request.getEmail())) {
                throw new BadRequestException("Email is already registered");
            }
            user.setEmail(request.getEmail());
        }
        if (request.getPhone() != null && !request.getPhone().equals(user.getPhone())) {
            if (userRepository.existsByPhone(request.getPhone())) {
                throw new BadRequestException("Phone number is already registered");
            }
            user.setPhone(request.getPhone());
        }
        userRepository.save(user);
        
        doctor = doctorRepository.save(doctor);
        log.info("Updated doctor: {} {}", doctor.getFirstName(), doctor.getLastName());
        return mapDoctorToDTO(doctor);
    }

    @Transactional
    public void deleteDoctor(UUID id) {
        Doctor doctor = doctorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
        
        // Soft delete
        doctor.setDeletedAt(java.time.Instant.now());
        doctor.setIsAvailable(false);
        doctorRepository.save(doctor);
        
        // Deactivate user account
        User user = doctor.getUser();
        user.setIsActive(false);
        userRepository.save(user);
        
        log.info("Deleted doctor: {} {}", doctor.getFirstName(), doctor.getLastName());
    }

    @Transactional
    public DoctorDTO assignChiefDoctor(UUID doctorId, boolean isChief) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
        
        doctor.setIsChief(isChief);
        doctor = doctorRepository.save(doctor);
        log.info("Updated chief status for doctor {} {}: {}", doctor.getFirstName(), doctor.getLastName(), isChief);
        return mapDoctorToDTO(doctor);
    }

    // ==================== STAFF MANAGEMENT ====================

    @Transactional
    public void createStaff(CreateStaffRequest request) {
        if (request.getRole() != UserRole.LAB_TECHNICIAN && request.getRole() != UserRole.ADMIN) {
            throw new BadRequestException("Invalid staff role. Must be LAB_TECHNICIAN or ADMIN");
        }

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email is already registered");
        }
        if (userRepository.existsByPhone(request.getPhone())) {
            throw new BadRequestException("Phone number is already registered");
        }

        User user = User.builder()
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .phone(request.getPhone())
                .role(request.getRole())
                .isActive(true)
                .build();
        user = userRepository.save(user);

        if (request.getRole() == UserRole.LAB_TECHNICIAN) {
            LabTechnician labTech = LabTechnician.builder()
                    .user(user)
                    .firstName(request.getFirstName())
                    .lastName(request.getLastName())
                    .employeeId(request.getEmployeeId())
                    .qualification(request.getQualification())
                    .specialization(request.getSpecialization())
                    .isAvailable(true)
                    .build();
            labTechnicianRepository.save(labTech);
            log.info("Created lab technician: {} {}", labTech.getFirstName(), labTech.getLastName());
        } else {
            Department department = null;
            if (request.getDepartmentId() != null) {
                department = departmentRepository.findById(request.getDepartmentId()).orElse(null);
            }
            
            Admin admin = Admin.builder()
                    .user(user)
                    .firstName(request.getFirstName())
                    .lastName(request.getLastName())
                    .employeeId(request.getEmployeeId())
                    .department(department)
                    .build();
            adminRepository.save(admin);
            log.info("Created admin: {} {}", admin.getFirstName(), admin.getLastName());
        }
    }

    @Transactional
    public void deleteStaff(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        if (user.getRole() == UserRole.LAB_TECHNICIAN) {
            LabTechnician labTech = labTechnicianRepository.findByUserId(userId).orElse(null);
            if (labTech != null) {
                labTech.setIsAvailable(false);
                labTech.setDeletedAt(java.time.Instant.now());
                labTechnicianRepository.save(labTech);
            }
        } else if (user.getRole() == UserRole.ADMIN) {
            Admin admin = adminRepository.findByUserId(userId).orElse(null);
            if (admin != null) {
                admin.setDeletedAt(java.time.Instant.now());
                adminRepository.save(admin);
            }
        }
        
        user.setIsActive(false);
        userRepository.save(user);
        log.info("Deleted staff user: {}", user.getEmail());
    }
@Transactional(readOnly = true)
    public List<StaffDTO> getAllLabTechnicians() {
        return labTechnicianRepository.findAllActive().stream()
                .map(this::mapLabTechnicianToDTO)
                .collect(Collectors.toList());
    }
@Transactional(readOnly = true)
    public List<StaffDTO> getAllAdmins() {
        return adminRepository.findAllActive().stream()
                .map(this::mapAdminToDTO)
                .collect(Collectors.toList());
    }

    // ==================== USER MANAGEMENT ====================

    @Transactional
    public void updateUser(UUID userId, UpdateUserRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        if (request.getEmail() != null && !request.getEmail().equals(user.getEmail())) {
            if (userRepository.existsByEmail(request.getEmail())) {
                throw new BadRequestException("Email is already registered");
            }
            user.setEmail(request.getEmail());
        }
        
        if (request.getPhone() != null && !request.getPhone().equals(user.getPhone())) {
            if (userRepository.existsByPhone(request.getPhone())) {
                throw new BadRequestException("Phone number is already registered");
            }
            user.setPhone(request.getPhone());
        }
        
        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        }
        
        if (request.getIsActive() != null) {
            user.setIsActive(request.getIsActive());
        }
        
        userRepository.save(user);
        log.info("Updated user: {}", user.getEmail());
    }

    @Transactional
    public void resetPassword(UUID userId, String newPassword) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        log.info("Reset password for user: {}", user.getEmail());
    }

    // ==================== PATIENT MANAGEMENT ====================

    @Transactional
    public void deletePatient(UUID patientId) {
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found"));
        
        // Soft delete
        patient.setDeletedAt(java.time.Instant.now());
        patientRepository.save(patient);
        
        // Deactivate user account
        User user = patient.getUser();
        user.setIsActive(false);
        userRepository.save(user);
        
        log.info("Deleted patient: {} {}", patient.getFirstName(), patient.getLastName());
    }

      @Transactional(readOnly = true)
    public List<PatientDTO> getAllPatients() {
        return patientRepository.findAllActiveList().stream()
                .map(this::mapPatientToDTO)
                .collect(Collectors.toList());
    }

    // ==================== CHIEF COMPLAINTS MANAGEMENT ====================

    public List<ChiefComplaintDTO> getAllChiefComplaints() {
        return chiefComplaintRepository.findAllActive().stream()
                .map(this::mapChiefComplaintToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public ChiefComplaintDTO createChiefComplaint(CreateChiefComplaintRequest request) {
        if (chiefComplaintRepository.existsByNameIgnoreCase(request.getName())) {
            throw new BadRequestException("Chief complaint with this name already exists");
        }

        Department department = null;
        if (request.getDepartmentId() != null) {
            department = departmentRepository.findById(request.getDepartmentId()).orElse(null);
        }

        ChiefComplaint complaint = ChiefComplaint.builder()
                .name(request.getName())
                .description(request.getDescription())
                .category(request.getCategory())
                .department(department)
                .displayOrder(request.getDisplayOrder() != null ? request.getDisplayOrder() : 0)
                .isActive(true)
                .build();
        
        complaint = chiefComplaintRepository.save(complaint);
        log.info("Created chief complaint: {}", complaint.getName());
        return mapChiefComplaintToDTO(complaint);
    }

    @Transactional
    public ChiefComplaintDTO updateChiefComplaint(UUID id, CreateChiefComplaintRequest request) {
        ChiefComplaint complaint = chiefComplaintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Chief complaint not found"));

        Department department = null;
        if (request.getDepartmentId() != null) {
            department = departmentRepository.findById(request.getDepartmentId()).orElse(null);
        }

        complaint.setName(request.getName());
        complaint.setDescription(request.getDescription());
        complaint.setCategory(request.getCategory());
        complaint.setDepartment(department);
        if (request.getDisplayOrder() != null) {
            complaint.setDisplayOrder(request.getDisplayOrder());
        }
        
        complaint = chiefComplaintRepository.save(complaint);
        log.info("Updated chief complaint: {}", complaint.getName());
        return mapChiefComplaintToDTO(complaint);
    }

    @Transactional
    public void deleteChiefComplaint(UUID id) {
        ChiefComplaint complaint = chiefComplaintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Chief complaint not found"));
        
        complaint.setIsActive(false);
        chiefComplaintRepository.save(complaint);
        log.info("Deleted chief complaint: {}", complaint.getName());
    }

    // ==================== LAB TEST TYPES MANAGEMENT ====================

    public List<LabTestTypeDTO> getAllLabTestTypes() {
        return labTestTypeRepository.findAllActive().stream()
                .map(this::mapLabTestTypeToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public LabTestTypeDTO createLabTestType(CreateLabTestTypeRequest request) {
        if (labTestTypeRepository.existsByNameIgnoreCase(request.getName())) {
            throw new BadRequestException("Lab test type with this name already exists");
        }

        LabTestType testType = LabTestType.builder()
                .code(request.getCode())
                .name(request.getName())
                .description(request.getDescription())
                .category(request.getCategory())
                .normalRange(request.getNormalRange())
                .unit(request.getUnit())
                .price(request.getPrice())
                .turnaroundHours(request.getTurnaroundHours() != null ? request.getTurnaroundHours() : 24)
                .requiresFasting(request.getRequiresFasting() != null ? request.getRequiresFasting() : false)
                .isActive(true)
                .build();
        
        testType = labTestTypeRepository.save(testType);
        log.info("Created lab test type: {}", testType.getName());
        return mapLabTestTypeToDTO(testType);
    }

    @Transactional
    public LabTestTypeDTO updateLabTestType(UUID id, CreateLabTestTypeRequest request) {
        LabTestType testType = labTestTypeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lab test type not found"));

        testType.setCode(request.getCode());
        testType.setName(request.getName());
        testType.setDescription(request.getDescription());
        testType.setCategory(request.getCategory());
        testType.setNormalRange(request.getNormalRange());
        testType.setUnit(request.getUnit());
        testType.setPrice(request.getPrice());
        if (request.getTurnaroundHours() != null) {
            testType.setTurnaroundHours(request.getTurnaroundHours());
        }
        if (request.getRequiresFasting() != null) {
            testType.setRequiresFasting(request.getRequiresFasting());
        }
        
        testType = labTestTypeRepository.save(testType);
        log.info("Updated lab test type: {}", testType.getName());
        return mapLabTestTypeToDTO(testType);
    }

    @Transactional
    public void deleteLabTestType(UUID id) {
        LabTestType testType = labTestTypeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lab test type not found"));
        
        testType.setIsActive(false);
        labTestTypeRepository.save(testType);
        log.info("Deleted lab test type: {}", testType.getName());
    }

    // ==================== DOCTOR AVAILABILITY MANAGEMENT ====================

    public List<DoctorAvailabilityDTO> getDoctorAvailability(UUID doctorId) {
        return doctorAvailabilityRepository.findActiveByDoctorId(doctorId).stream()
                .map(this::mapDoctorAvailabilityToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public DoctorAvailabilityDTO createDoctorAvailability(CreateDoctorAvailabilityRequest request) {
        Doctor doctor = doctorRepository.findById(request.getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));

        DoctorAvailability availability = DoctorAvailability.builder()
                .doctor(doctor)
                .dayOfWeek(request.getDayOfWeek())
                .startTime(request.getStartTime())
                .endTime(request.getEndTime())
                .slotDurationMinutes(request.getSlotDurationMinutes() != null ? request.getSlotDurationMinutes() : 15)
                .isActive(true)
                .build();
        
        availability = doctorAvailabilityRepository.save(availability);
        log.info("Created availability for doctor {} on {}", doctor.getFullName(), request.getDayOfWeek());
        return mapDoctorAvailabilityToDTO(availability);
    }

    @Transactional
    public DoctorAvailabilityDTO updateDoctorAvailability(UUID id, CreateDoctorAvailabilityRequest request) {
        DoctorAvailability availability = doctorAvailabilityRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Availability not found"));

        availability.setDayOfWeek(request.getDayOfWeek());
        availability.setStartTime(request.getStartTime());
        availability.setEndTime(request.getEndTime());
        if (request.getSlotDurationMinutes() != null) {
            availability.setSlotDurationMinutes(request.getSlotDurationMinutes());
        }
        
        availability = doctorAvailabilityRepository.save(availability);
        log.info("Updated availability {} for doctor {}", id, availability.getDoctor().getFullName());
        return mapDoctorAvailabilityToDTO(availability);
    }

    @Transactional
    public void deleteDoctorAvailability(UUID id) {
        DoctorAvailability availability = doctorAvailabilityRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Availability not found"));
        
        availability.setIsActive(false);
        doctorAvailabilityRepository.save(availability);
        log.info("Deleted availability {} for doctor {}", id, availability.getDoctor().getFullName());
    }

    // ==================== TREATMENT TEMPLATE MANAGEMENT ====================
@Transactional(readOnly = true)
    public List<TreatmentTemplateDTO> getAllTreatmentTemplates() {
        return treatmentTemplateRepository.findAllActive().stream()
                .map(this::mapTreatmentTemplateToDTO)
                .collect(Collectors.toList());
    }
@Transactional(readOnly = true)
    public List<TreatmentTemplateDTO> getTreatmentTemplatesByDepartment(UUID departmentId) {
        return treatmentTemplateRepository.findByDepartmentId(departmentId).stream()
                .map(this::mapTreatmentTemplateToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public TreatmentTemplateDTO createTreatmentTemplate(CreateTreatmentTemplateRequest request) {
        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department not found"));

        DepartmentTreatmentTemplate template = DepartmentTreatmentTemplate.builder()
                .department(department)
                .templateName(request.getTemplateName())
                .diagnosisPattern(request.getDiagnosisPattern())
                .treatmentApproach(request.getTreatmentApproach())
                .treatmentGoals(request.getTreatmentGoals())
                .proceduresPlanned(request.getProceduresPlanned())
                .estimatedDuration(request.getEstimatedDuration())
                .defaultMilestones(request.getDefaultMilestones())
                .description(request.getDescription())
                .basePrice(request.getBasePrice() != null ? request.getBasePrice() : BigDecimal.ZERO)
                .pricePerSession(request.getPricePerSession() != null ? request.getPricePerSession() : BigDecimal.ZERO)
                .totalSessions(request.getTotalSessions() != null ? request.getTotalSessions() : 1)
                .isActive(true)
                .build();

        template = treatmentTemplateRepository.save(template);
        log.info("Created treatment template: {}", template.getTemplateName());
        return mapTreatmentTemplateToDTO(template);
    }

    @Transactional
    public TreatmentTemplateDTO updateTreatmentTemplate(UUID id, CreateTreatmentTemplateRequest request) {
        DepartmentTreatmentTemplate template = treatmentTemplateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Treatment template not found"));

        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department not found"));

        template.setDepartment(department);
        template.setTemplateName(request.getTemplateName());
        template.setDiagnosisPattern(request.getDiagnosisPattern());
        template.setTreatmentApproach(request.getTreatmentApproach());
        template.setTreatmentGoals(request.getTreatmentGoals());
        template.setProceduresPlanned(request.getProceduresPlanned());
        template.setEstimatedDuration(request.getEstimatedDuration());
        template.setDefaultMilestones(request.getDefaultMilestones());
        template.setDescription(request.getDescription());
        if (request.getBasePrice() != null) {
            template.setBasePrice(request.getBasePrice());
        }
        if (request.getPricePerSession() != null) {
            template.setPricePerSession(request.getPricePerSession());
        }
        if (request.getTotalSessions() != null) {
            template.setTotalSessions(request.getTotalSessions());
        }

        template = treatmentTemplateRepository.save(template);
        log.info("Updated treatment template: {}", template.getTemplateName());
        return mapTreatmentTemplateToDTO(template);
    }

    @Transactional
    public void deleteTreatmentTemplate(UUID id) {
        DepartmentTreatmentTemplate template = treatmentTemplateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Treatment template not found"));

        template.setDeletedAt(Instant.now());
        template.setIsActive(false);
        treatmentTemplateRepository.save(template);
        log.info("Deleted treatment template: {}", template.getTemplateName());
    }

     @Transactional(readOnly = true)
    public List<ActiveTreatmentPlanOverviewDTO> getActiveTreatmentPlansOverview() {
        List<TreatmentPlan> plans = treatmentPlanRepository.findAllActiveForAdmin();
        return plans.stream()
                .map(this::mapToActiveOverviewDTO)
                .collect(Collectors.toList());
    }

    private ActiveTreatmentPlanOverviewDTO mapToActiveOverviewDTO(TreatmentPlan plan) {
        var sorted = plan.getMilestones().stream()
                .sorted(Comparator.comparing(TreatmentPlanMilestone::getSequenceOrder, Comparator.nullsLast(Comparator.naturalOrder())))
                .toList();
        int total = sorted.size();
        int currentIndex = 1;
        String currentName = total > 0 ? sorted.get(0).getMilestoneName() : "-";
        for (TreatmentPlanMilestone m : sorted) {
            if (!"COMPLETED".equalsIgnoreCase(m.getStatus())) {
                currentIndex = m.getSequenceOrder() != null ? m.getSequenceOrder() : currentIndex;
                currentName = m.getMilestoneName();
                break;
            }
            currentIndex = m.getSequenceOrder() != null ? m.getSequenceOrder() : currentIndex;
            currentName = m.getMilestoneName();
        }
        if (total > 0 && "COMPLETED".equalsIgnoreCase(sorted.get(total - 1).getStatus())) {
            currentIndex = sorted.get(total - 1).getSequenceOrder() != null ? sorted.get(total - 1).getSequenceOrder() : total;
            currentName = sorted.get(total - 1).getMilestoneName();
        }
        return ActiveTreatmentPlanOverviewDTO.builder()
                .planId(plan.getId())
                .planName(plan.getPlanName())
                .patientId(plan.getPatient().getId())
                .patientName(plan.getPatient().getFullName())
                .patientMrn(plan.getPatient().getMedicalRecordNumber())
                .doctorId(plan.getDoctor().getId())
                .doctorName(plan.getDoctor().getFullName())
                .departmentName(plan.getDoctor().getDepartment().getName())
                .currentStageIndex(total > 0 ? currentIndex : null)
                .currentStageName(currentName)
                .totalStages(total)
                .status(plan.getStatus())
                .startDate(plan.getStartDate())
                .expectedEndDate(plan.getExpectedEndDate())
                .build();
    }
    // ==================== PATIENT EDIT ====================

    @Transactional
    public PatientDTO updatePatient(UUID patientId, UpdatePatientRequest request) {
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found"));

        patient.setFirstName(request.getFirstName());
        patient.setLastName(request.getLastName());
        patient.setDateOfBirth(request.getDateOfBirth());
        patient.setGender(request.getGender());
        patient.setBloodGroup(request.getBloodGroup());
        patient.setAddress(request.getAddress());
        patient.setCity(request.getCity());
        patient.setState(request.getState());
        patient.setPostalCode(request.getPostalCode());
        patient.setEmergencyContactName(request.getEmergencyContactName());
        patient.setEmergencyContactPhone(request.getEmergencyContactPhone());
        patient.setAllergies(request.getAllergies());
        patient.setChronicConditions(request.getChronicConditions());

        // Update user email/phone if provided
        User user = patient.getUser();
        if (request.getEmail() != null && !request.getEmail().equals(user.getEmail())) {
            if (userRepository.existsByEmail(request.getEmail())) {
                throw new BadRequestException("Email is already registered");
            }
            user.setEmail(request.getEmail());
        }
        if (request.getPhone() != null && !request.getPhone().equals(user.getPhone())) {
            if (userRepository.existsByPhone(request.getPhone())) {
                throw new BadRequestException("Phone number is already registered");
            }
            user.setPhone(request.getPhone());
        }
        userRepository.save(user);

        patient = patientRepository.save(patient);
        log.info("Updated patient: {} {}", patient.getFirstName(), patient.getLastName());
        return mapPatientToDTO(patient);
    }

    // ==================== MAPPERS ====================

    private DepartmentDTO mapDepartmentToDTO(Department department) {
        return DepartmentDTO.builder()
                .id(department.getId())
                .name(department.getName())
                .description(department.getDescription())
                .floorNumber(department.getFloorNumber())
                .isActive(department.getIsActive())
                .build();
    }

    private DoctorDTO mapDoctorToDTO(Doctor doctor) {
        DoctorDTO.DoctorDTOBuilder builder = DoctorDTO.builder()
                .id(doctor.getId())
                .firstName(doctor.getFirstName())
                .lastName(doctor.getLastName())
                .specialization(doctor.getSpecialization())
                .qualification(doctor.getQualification())
                .licenseNumber(doctor.getLicenseNumber())
                .yearsOfExperience(doctor.getYearsOfExperience())
                .consultationFee(doctor.getConsultationFee())
                .bio(doctor.getBio())
                .profileImageUrl(doctor.getProfileImageUrl())
                .isAvailable(doctor.getIsAvailable())
                .maxPatientsPerDay(doctor.getMaxPatientsPerDay())
                .avgConsultationTimeMinutes(doctor.getAvgConsultationTimeMinutes());

        if (doctor.getUser() != null) {
            builder.userId(doctor.getUser().getId())
                   .email(doctor.getUser().getEmail())
                   .phone(doctor.getUser().getPhone());
        }

        if (doctor.getDepartment() != null) {
            builder.departmentId(doctor.getDepartment().getId())
                   .departmentName(doctor.getDepartment().getName());
        }

        return builder.build();
    }

    private PatientDTO mapPatientToDTO(Patient patient) {
        return PatientDTO.builder()
                .id(patient.getId())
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
                .userId(patient.getUser() != null ? patient.getUser().getId() : null)
                .email(patient.getUser() != null ? patient.getUser().getEmail() : null)
                .phone(patient.getUser() != null ? patient.getUser().getPhone() : null)
                .build();
    }

    private ChiefComplaintDTO mapChiefComplaintToDTO(ChiefComplaint complaint) {
        return ChiefComplaintDTO.builder()
                .id(complaint.getId())
                .name(complaint.getName())
                .description(complaint.getDescription())
                .category(complaint.getCategory())
                .departmentId(complaint.getDepartment() != null ? complaint.getDepartment().getId() : null)
                .departmentName(complaint.getDepartment() != null ? complaint.getDepartment().getName() : null)
                .isActive(complaint.getIsActive())
                .displayOrder(complaint.getDisplayOrder())
                .build();
    }

    private LabTestTypeDTO mapLabTestTypeToDTO(LabTestType testType) {
        return LabTestTypeDTO.builder()
                .id(testType.getId())
                .code(testType.getCode())
                .name(testType.getName())
                .description(testType.getDescription())
                .category(testType.getCategory())
                .normalRange(testType.getNormalRange())
                .unit(testType.getUnit())
                .price(testType.getPrice())
                .turnaroundHours(testType.getTurnaroundHours())
                .requiresFasting(testType.getRequiresFasting())
                .isActive(testType.getIsActive())
                .build();
    }

    private StaffDTO mapLabTechnicianToDTO(LabTechnician labTech) {
        StaffDTO.StaffDTOBuilder builder = StaffDTO.builder()
                .id(labTech.getId())
                .firstName(labTech.getFirstName())
                .lastName(labTech.getLastName())
                .employeeId(labTech.getEmployeeId())
                .qualification(labTech.getQualification())
                .specialization(labTech.getSpecialization())
                .isAvailable(labTech.getIsAvailable())
                .role(UserRole.LAB_TECHNICIAN);

        if (labTech.getUser() != null) {
            builder.userId(labTech.getUser().getId())
                   .email(labTech.getUser().getEmail())
                   .phone(labTech.getUser().getPhone());
        }

        return builder.build();
    }

    private StaffDTO mapAdminToDTO(Admin admin) {
        StaffDTO.StaffDTOBuilder builder = StaffDTO.builder()
                .id(admin.getId())
                .firstName(admin.getFirstName())
                .lastName(admin.getLastName())
                .employeeId(admin.getEmployeeId())
                .role(UserRole.ADMIN);

        if (admin.getUser() != null) {
            builder.userId(admin.getUser().getId())
                   .email(admin.getUser().getEmail())
                   .phone(admin.getUser().getPhone());
        }

        if (admin.getDepartment() != null) {
            builder.departmentId(admin.getDepartment().getId())
                   .departmentName(admin.getDepartment().getName());
        }

        return builder.build();
    }

    private DoctorAvailabilityDTO mapDoctorAvailabilityToDTO(DoctorAvailability availability) {
        return DoctorAvailabilityDTO.builder()
                .id(availability.getId())
                .doctorId(availability.getDoctor().getId())
                .doctorName(availability.getDoctor().getFullName())
                .dayOfWeek(availability.getDayOfWeek())
                .startTime(availability.getStartTime())
                .endTime(availability.getEndTime())
                .slotDurationMinutes(availability.getSlotDurationMinutes())
                .isActive(availability.getIsActive())
                .build();
    }

    // ==================== ROLE MANAGEMENT ====================

    private static final Map<String, String> DEFAULT_DESCRIPTIONS = Map.of(
        "ADMIN", "Full system access. Can manage all hospital settings, users, and data.",
        "DOCTOR", "Can view and manage assigned patients, create prescriptions, and treatment plans.",
        "PATIENT", "Can view own medical records, book appointments, and communicate with doctors.",
        "LAB_TECHNICIAN", "Can process lab orders, upload results, and manage lab workflows.",
        "PHARMACY_STAFF", "Can manage pharmacy orders and medication dispensing."
    );

    private static final Map<String, String> DEFAULT_DISPLAY_NAMES = Map.of(
        "ADMIN", "Administrator",
        "DOCTOR", "Doctor",
        "PATIENT", "Patient",
        "LAB_TECHNICIAN", "Lab Technician",
        "PHARMACY_STAFF", "Pharmacy Staff"
    );

    public List<Map<String, Object>> getRolesWithCounts() {
        Map<String, Long> countMap = new java.util.LinkedHashMap<>();
        for (UserRole role : UserRole.values()) {
            countMap.put(role.name(), 0L);
        }
        for (Object[] row : userRepository.countByRole()) {
            UserRole role = (UserRole) row[0];
            Long count = (Long) row[1];
            countMap.put(role.name(), count);
        }
        List<Map<String, Object>> result = new java.util.ArrayList<>();
        for (Map.Entry<String, Long> entry : countMap.entrySet()) {
            String roleName = entry.getKey();
            String displayKey = "role_display_" + roleName;
            String descKey = "role_desc_" + roleName;
            String displayName = hospitalSettingsRepository.findBySettingKey(displayKey)
                .map(HospitalSettings::getSettingValue).orElse(DEFAULT_DISPLAY_NAMES.getOrDefault(roleName, roleName));
            String description = hospitalSettingsRepository.findBySettingKey(descKey)
                .map(HospitalSettings::getSettingValue).orElse(DEFAULT_DESCRIPTIONS.getOrDefault(roleName, ""));
            Map<String, Object> roleInfo = new java.util.LinkedHashMap<>();
            roleInfo.put("role", roleName);
            roleInfo.put("displayName", displayName);
            roleInfo.put("description", description);
            roleInfo.put("userCount", entry.getValue());
            result.add(roleInfo);
        }
        return result;
    }

    @Transactional
    public void updateRoleConfig(String roleName, String displayName, String description) {
        UserRole.valueOf(roleName.toUpperCase());
        saveOrUpdateSetting("role_display_" + roleName, displayName != null ? displayName : "", "STRING", "ROLES");
        saveOrUpdateSetting("role_desc_" + roleName, description != null ? description : "", "STRING", "ROLES");
    }

    private void saveOrUpdateSetting(String key, String value, String type, String category) {
        hospitalSettingsRepository.findBySettingKey(key).ifPresentOrElse(
            s -> { s.setSettingValue(value); hospitalSettingsRepository.save(s); },
            () -> hospitalSettingsRepository.save(HospitalSettings.builder()
                .settingKey(key).settingValue(value).settingType(type).category(category).isActive(true).build())
        );
    }

    public List<Map<String, Object>> getUsersByRole(String roleName) {
        UserRole role = UserRole.valueOf(roleName.toUpperCase());
        List<User> users = userRepository.findAllActiveByRole(role);
        List<Map<String, Object>> result = new java.util.ArrayList<>();
        for (User u : users) {
            Map<String, Object> info = new java.util.LinkedHashMap<>();
            info.put("id", u.getId());
            String firstName = "";
            String lastName = "";
            if (u.getPatient() != null) {
                firstName = u.getPatient().getFirstName();
                lastName = u.getPatient().getLastName();
            } else if (u.getDoctor() != null) {
                firstName = u.getDoctor().getFirstName();
                lastName = u.getDoctor().getLastName();
            } else if (u.getLabTechnician() != null) {
                firstName = u.getLabTechnician().getFirstName();
                lastName = u.getLabTechnician().getLastName();
            } else if (u.getAdmin() != null) {
                firstName = u.getAdmin().getFirstName();
                lastName = u.getAdmin().getLastName();
            }
            info.put("firstName", firstName != null ? firstName : "");
            info.put("lastName", lastName != null ? lastName : "");
            info.put("email", u.getEmail());
            info.put("phone", u.getPhone());
            info.put("isActive", u.getIsActive());
            info.put("createdAt", u.getCreatedAt());
            result.add(info);
        }
        return result;
    }

    @Transactional
    public void changeUserRole(UUID userId, String newRole) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        UserRole role = UserRole.valueOf(newRole.toUpperCase());
        user.setRole(role);
        userRepository.save(user);
    }

    @SuppressWarnings("unchecked")
    private TreatmentTemplateDTO mapTreatmentTemplateToDTO(DepartmentTreatmentTemplate template) {
        return TreatmentTemplateDTO.builder()
                .id(template.getId())
                .departmentId(template.getDepartment() != null ? template.getDepartment().getId() : null)
                .departmentName(template.getDepartment() != null ? template.getDepartment().getName() : null)
                .templateName(template.getTemplateName())
                .diagnosisPattern(template.getDiagnosisPattern())
                .treatmentApproach(template.getTreatmentApproach())
                .treatmentGoals(template.getTreatmentGoals())
                .proceduresPlanned(template.getProceduresPlanned())
                .estimatedDuration(template.getEstimatedDuration())
                .defaultMilestones(DepartmentTreatmentPlanService.normalizeDefaultMilestones(template.getDefaultMilestones()))
                .description(template.getDescription())
                .isActive(template.getIsActive())
                .createdById(template.getCreatedBy() != null ? template.getCreatedBy().getId() : null)
                .createdByName(template.getCreatedBy() != null ? template.getCreatedBy().getFullName() : null)
                .basePrice(template.getBasePrice())
                .pricePerSession(template.getPricePerSession())
                .totalSessions(template.getTotalSessions())
                .build();
    }
}
