package com.hospital.api.service;

import com.hospital.api.dto.walkin.WalkInRegistrationRequest;
import com.hospital.api.dto.walkin.WalkInRequest;
import com.hospital.api.dto.walkin.WalkInResponse;
import com.hospital.api.entity.*;
import com.hospital.api.enums.QueueStatus;
import com.hospital.api.enums.UserRole;
import com.hospital.api.exception.BadRequestException;
import com.hospital.api.exception.ResourceNotFoundException;
import com.hospital.api.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Service for handling walk-in patient registration and check-in.
 * Walk-in patients are those who come to the hospital without a prior appointment.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class WalkInService {

    private final PatientRepository patientRepository;
    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;
    private final DepartmentRepository departmentRepository;
    private final ChiefComplaintRepository chiefComplaintRepository;
    private final HospitalQueueRepository queueRepository;
    private final PasswordEncoder passwordEncoder;
    private final NotificationService notificationService;
    private final FeeRulesService feeRulesService;

    // Average consultation time for estimation
    private static final int AVG_CONSULTATION_MINUTES = 15;

    /**
     * Check-in an existing patient as a walk-in.
     * Used when a registered patient comes to the hospital without an appointment.
     */
    @Transactional
    public WalkInResponse checkInExistingPatient(WalkInRequest request) {
        // Validate patient
        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "id", request.getPatientId()));

        // Validate department
        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", request.getDepartmentId()));

        // Validate chief complaint
        ChiefComplaint chiefComplaint = chiefComplaintRepository.findById(request.getChiefComplaintId())
                .orElseThrow(() -> new ResourceNotFoundException("Chief Complaint", "id", request.getChiefComplaintId()));

        // Check if patient is already in queue today (may have multiple entries e.g. referred out + new)
        List<HospitalQueue> existingQueues = queueRepository.findAllByPatientIdAndDate(patient.getId(), LocalDate.now());
        boolean alreadyWaiting = existingQueues.stream()
                .anyMatch(q -> q.getStatus() == QueueStatus.WAITING || q.getStatus() == QueueStatus.CALLED);
        if (alreadyWaiting) {
            HospitalQueue waiting = existingQueues.stream()
                    .filter(q -> q.getStatus() == QueueStatus.WAITING || q.getStatus() == QueueStatus.CALLED)
                    .findFirst()
                    .orElseThrow();
            throw new BadRequestException("Patient is already checked in for today. Queue number: " + waiting.getQueueNumber());
        }

        // Assign doctor based on preference or load balancing
        Doctor assignedDoctor = assignDoctor(request.getPreferredDoctorId(), department.getId());

        // Create queue entry
        String registrationCategory = request.getRegistrationCategory() != null ? request.getRegistrationCategory() : "NORMAL";
        HospitalQueue queueEntry = createWalkInQueueEntry(
                patient, assignedDoctor, department, chiefComplaint,
                request.getReasonForVisit(), request.getPriority(), registrationCategory
        );

        // Calculate estimated wait time
        int patientsAhead = calculatePatientsAhead(assignedDoctor.getId());
        int estimatedWait = patientsAhead * AVG_CONSULTATION_MINUTES;
        queueEntry.setEstimatedWaitMinutes(estimatedWait);
        queueEntry = queueRepository.save(queueEntry);

        java.math.BigDecimal fee = feeRulesService.calculateRegistrationFee(patient.getId(), registrationCategory);
        log.info("Walk-in check-in completed for patient {} with doctor {}, queue number: {}, registration fee: {}",
                patient.getId(), assignedDoctor.getId(), queueEntry.getQueueNumber(), fee);

        // Send notification
        notificationService.sendQueueCheckInNotification(queueEntry);

        return buildResponse(queueEntry, patient, assignedDoctor, department, chiefComplaint, false, patientsAhead);
    }

    /**
     * Register a new patient and immediately check them in as a walk-in.
     * Used for new patients at reception/kiosk.
     * NOTE: Allows multiple patients with the same phone number (for dependents like family members)
     */
    @Transactional
    public WalkInResponse registerAndCheckIn(WalkInRegistrationRequest request) {
        // Check for existing email (email must still be unique)
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email is already registered. Please use a different email or use existing patient check-in.");
        }

        // Normalize phone - allow multiple patients with same phone for dependents (e.g., parent and child)
        String normalizedPhone = normalizePhone(request.getPhone());

        // Validate department
        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", request.getDepartmentId()));

        // Validate chief complaint
        ChiefComplaint chiefComplaint = chiefComplaintRepository.findById(request.getChiefComplaintId())
                .orElseThrow(() -> new ResourceNotFoundException("Chief Complaint", "id", request.getChiefComplaintId()));

        // Create user (generate random password since walk-in patients can use OTP later)
        User user = User.builder()
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(UUID.randomUUID().toString()))
                .phone(normalizedPhone)
                .role(UserRole.PATIENT)
                .isActive(true)
                .isPhoneVerified(false) // Will be verified later via OTP
                .build();
        user = userRepository.save(user);

        // Create patient profile
        Patient patient = Patient.builder()
                .user(user)
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .dateOfBirth(request.getDateOfBirth())
                .gender(request.getGender())
                .bloodGroup(request.getBloodGroup())
                .address(request.getAddress())
                .city(request.getCity())
                .state(request.getState())
                .postalCode(request.getPostalCode())
                .emergencyContactName(request.getEmergencyContactName())
                .emergencyContactPhone(request.getEmergencyContactPhone())
                .build();
        patient = patientRepository.save(patient);

        log.info("New walk-in patient registered: {} ({})", patient.getFullName(), user.getEmail());

        // Assign doctor based on preference or load balancing
        Doctor assignedDoctor = assignDoctor(request.getPreferredDoctorId(), department.getId());

        // Create queue entry
        String registrationCategory = request.getRegistrationCategory() != null ? request.getRegistrationCategory() : "NORMAL";
        HospitalQueue queueEntry = createWalkInQueueEntry(
                patient, assignedDoctor, department, chiefComplaint,
                request.getReasonForVisit(), request.getPriority(), registrationCategory
        );

        // Calculate estimated wait time
        int patientsAhead = calculatePatientsAhead(assignedDoctor.getId());
        int estimatedWait = patientsAhead * AVG_CONSULTATION_MINUTES;
        queueEntry.setEstimatedWaitMinutes(estimatedWait);
        queueEntry = queueRepository.save(queueEntry);

        java.math.BigDecimal fee = feeRulesService.calculateRegistrationFee(patient.getId(), registrationCategory);
        log.info("Walk-in registration and check-in completed for new patient {}, queue number: {}, registration fee: {}",
                patient.getId(), queueEntry.getQueueNumber(), fee);

        // Send welcome and check-in notification
        notificationService.sendWelcomeNotification(patient);
        notificationService.sendQueueCheckInNotification(queueEntry);

        return buildResponse(queueEntry, patient, assignedDoctor, department, chiefComplaint, true, patientsAhead);
    }

    /**
     * Find a patient by phone number for quick walk-in lookup.
     */
    @Transactional(readOnly = true)
    /**
     * Find patients by phone number. Returns a list since multiple family members
     * (dependents) can share the same phone number.
     */
    public List<Patient> findPatientsByPhone(String phone) {
        String normalizedPhone = normalizePhone(phone);
        List<User> users = userRepository.findAllByPhone(normalizedPhone);
        return users.stream()
                .map(user -> patientRepository.findByUserId(user.getId()).orElse(null))
                .filter(patient -> patient != null)
                .collect(java.util.stream.Collectors.toList());
    }

    /**
     * @deprecated Use findPatientsByPhone instead for supporting multiple patients per phone
     */
    @Deprecated
    public Optional<Patient> findPatientByPhone(String phone) {
        List<Patient> patients = findPatientsByPhone(phone);
        return patients.isEmpty() ? Optional.empty() : Optional.of(patients.get(0));
    }

    /**
     * Get available doctors in a department for walk-in selection.
     */
    @Transactional(readOnly = true)
    public List<Doctor> getAvailableDoctorsForWalkIn(UUID departmentId) {
        return doctorRepository.findAvailableByDepartmentId(departmentId);
    }

    /**
     * Assign a doctor based on preference or load balancing.
     */    /**
     * Assign a doctor based on preference or load balancing.
     */
    private Doctor assignDoctor(UUID preferredDoctorId, UUID departmentId) {
        // If preferred doctor is specified, try to use them
        if (preferredDoctorId != null) {
            Doctor preferred = doctorRepository.findByIdWithDepartment(preferredDoctorId)
                    .orElseThrow(() -> new ResourceNotFoundException("Doctor", "id", preferredDoctorId));
            
            if (!preferred.getIsAvailable()) {
                throw new BadRequestException("Preferred doctor is not available");
            }
            
            if (!preferred.getDepartment().getId().equals(departmentId)) {
                throw new BadRequestException("Preferred doctor is not in the selected department");
            }
            
            // Check if doctor has reached max patients for the day
            long currentPatients = queueRepository.countWaitingByDoctorAndDate(preferred.getId(), LocalDate.now());
            if (currentPatients >= preferred.getMaxPatientsPerDay()) {
                throw new BadRequestException("Preferred doctor has reached maximum patients for today");
            }
            
            return preferred;
        }

        // Load balancing: assign to doctor with least queue
        List<Doctor> availableDoctors = doctorRepository.findAvailableByDepartmentId(departmentId);
        
        if (availableDoctors.isEmpty()) {
            throw new BadRequestException("No doctors available in the selected department");
        }

        // Find doctor with minimum queue
        Doctor selectedDoctor = null;
        long minQueueCount = Long.MAX_VALUE;

        for (Doctor doctor : availableDoctors) {
            long queueCount = queueRepository.countWaitingByDoctorAndDate(doctor.getId(), LocalDate.now());
            
            // Skip if doctor has reached max patients
            if (queueCount >= doctor.getMaxPatientsPerDay()) {
                continue;
            }
            
            if (queueCount < minQueueCount) {
                minQueueCount = queueCount;
                selectedDoctor = doctor;
            }
        }

        if (selectedDoctor == null) {
            throw new BadRequestException("All doctors in the department have reached their daily patient limit");
        }

        return selectedDoctor;
    }
   

    /**
     * Create a walk-in queue entry.
     */
    private HospitalQueue createWalkInQueueEntry(
            Patient patient,
            Doctor doctor,
            Department department,
            ChiefComplaint chiefComplaint,
            String reasonForVisit,
            Integer priority,
            String registrationCategory
    ) {
        Integer queueNumber = queueRepository.getNextQueueNumberByDepartment(department.getId(), LocalDate.now());

        return HospitalQueue.builder()
                .patient(patient)
                .doctor(doctor)
                .department(department)
                .chiefComplaint(chiefComplaint)
                .reasonForVisit(reasonForVisit)
                .queueNumber(queueNumber)
                .queueDate(LocalDate.now())
                .status(QueueStatus.WAITING)
                .priority(priority != null ? priority : 0)
                .checkInTime(Instant.now())
                .isWalkIn(true)
                .visitType("WALK_IN")
                .registrationCategory(registrationCategory != null ? registrationCategory : "NORMAL")
                .build();
    }

    /**
     * Calculate number of patients ahead in queue.
     */
    private int calculatePatientsAhead(UUID doctorId) {
        return (int) queueRepository.countWaitingByDoctorAndDate(doctorId, LocalDate.now());
    }

    /**
     * Build the response DTO.
     */
    private WalkInResponse buildResponse(
            HospitalQueue queue,
            Patient patient,
            Doctor doctor,
            Department department,
            ChiefComplaint chiefComplaint,
            boolean isNewPatient,
            int patientsAhead
    ) {
        return WalkInResponse.builder()
                .queueId(queue.getId())
                .queueNumber(queue.getQueueNumber())
                .status(queue.getStatus())
                .queueDate(queue.getQueueDate())
                .checkInTime(queue.getCheckInTime())
                .estimatedWaitMinutes(queue.getEstimatedWaitMinutes())
                .patientsAhead(patientsAhead)
                .patientId(patient.getId())
                .patientName(patient.getFullName())
                .patientMrn(patient.getMedicalRecordNumber())
                .doctorId(doctor.getId())
                .doctorName(doctor.getFullName())
                .doctorSpecialization(doctor.getSpecialization())
                .departmentId(department.getId())
                .departmentName(department.getName())
                .chiefComplaintId(chiefComplaint.getId())
                .chiefComplaintName(chiefComplaint.getName())
                .reasonForVisit(queue.getReasonForVisit())
                .isNewPatient(isNewPatient)
                .message(String.format(
                        "Successfully checked in! Your queue number is %d. " +
                        "Estimated wait time: %d minutes. " +
                        "Patients ahead: %d",
                        queue.getQueueNumber(),
                        queue.getEstimatedWaitMinutes(),
                        patientsAhead
                ))
                .build();
    }

    /**
     * Normalize phone number (remove non-digits, remove country code).
     */
    private String normalizePhone(String phone) {
        if (phone == null) return null;
        String digits = phone.replaceAll("[^0-9]", "");
        if (digits.startsWith("91") && digits.length() > 10) {
            digits = digits.substring(2);
        }
        if (digits.startsWith("0") && digits.length() > 10) {
            digits = digits.substring(1);
        }
        return digits;
    }
}
