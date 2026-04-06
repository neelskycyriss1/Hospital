package com.hospital.api.service;

import com.hospital.api.dto.appointment.AppointmentDTO;
import com.hospital.api.dto.appointment.BookAppointmentRequest;
import com.hospital.api.dto.common.PageResponse;
import com.hospital.api.entity.*;
import com.hospital.api.enums.AppointmentStatus;
import com.hospital.api.enums.QueueStatus;
import com.hospital.api.exception.BadRequestException;
import com.hospital.api.exception.ConflictException;
import com.hospital.api.exception.ResourceNotFoundException;
import com.hospital.api.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.hospital.api.dto.treatment.ActiveTreatmentStageSummaryDTO;
import com.hospital.api.service.PatientMedicalRecordService;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final TimeSlotRepository timeSlotRepository;
    private final HospitalQueueRepository queueRepository;
    private final NotificationService notificationService;
    private final PatientMedicalRecordService patientMedicalRecordService;
    @Transactional
    public AppointmentDTO bookAppointment(UUID patientId, BookAppointmentRequest request) {
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "id", patientId));

        Doctor doctor = doctorRepository.findById(request.getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "id", request.getDoctorId()));

        if (!doctor.getIsAvailable()) {
            throw new BadRequestException("Doctor is not available for appointments");
        }

        // Check for conflicts
        List<Appointment> conflicts = appointmentRepository.findConflictingAppointments(
                doctor.getId(),
                request.getAppointmentDate(),
                request.getStartTime(),
                request.getStartTime().plusMinutes(doctor.getAvgConsultationTimeMinutes())
        );

        if (!conflicts.isEmpty()) {
            throw new ConflictException("This time slot is already booked");
        }

        // Check max patients per day
        long appointmentsCount = appointmentRepository.countByDoctorAndDate(
                doctor.getId(), request.getAppointmentDate());
        if (appointmentsCount >= doctor.getMaxPatientsPerDay()) {
            throw new BadRequestException("Doctor has reached maximum appointments for this day");
        }

               // Handle time slot if provided
        TimeSlot timeSlot = null;
        if (request.getTimeSlotId() != null) {
            timeSlot = timeSlotRepository.findById(request.getTimeSlotId())
                    .orElseGet(() -> timeSlotRepository
                            .findByDoctorIdAndDateAndStartTime(
                                    request.getDoctorId(),
                                    request.getAppointmentDate(),
                                    request.getStartTime())
                            .orElse(null));

                        if (timeSlot != null) {
                if (!timeSlot.getIsAvailable() || timeSlot.getIsBlocked()) {
                    throw new BadRequestException("Selected time slot is not available");
                }
                appointmentRepository.findByTimeSlotId(timeSlot.getId())
                        .filter(a -> a.getStatus() != AppointmentStatus.CANCELLED
                                && a.getStatus() != AppointmentStatus.NO_SHOW)
                        .ifPresent(a -> {
                            throw new ConflictException("This time slot is already booked by another patient");
                        });
                timeSlot.setIsAvailable(false);
                timeSlotRepository.save(timeSlot);
            }
            // If slot row missing (e.g. deleted/regenerated), continue with timeSlot=null; appointment still created
        }
        Appointment appointment = Appointment.builder()
                .patient(patient)
                .doctor(doctor)
                .timeSlot(timeSlot)
                .appointmentDate(request.getAppointmentDate())
                .startTime(request.getStartTime())
                .endTime(request.getStartTime().plusMinutes(doctor.getAvgConsultationTimeMinutes()))
                .status(AppointmentStatus.SCHEDULED)
                .reasonForVisit(request.getReasonForVisit())
                .build();

        appointment = appointmentRepository.save(appointment);
        log.info("Appointment booked: {} for patient {} with doctor {}", 
                appointment.getId(), patient.getId(), doctor.getId());

        AppointmentDTO dto = mapToDTO(appointment);
        notificationService.sendAppointmentConfirmation(appointment.getId());

        return dto;
    }

    @Transactional
    public AppointmentDTO checkIn(UUID appointmentId) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment", "id", appointmentId));

        if (appointment.getStatus() != AppointmentStatus.SCHEDULED) {
            throw new BadRequestException("Cannot check in appointment with status: " + appointment.getStatus());
        }

        if (!appointment.getAppointmentDate().equals(LocalDate.now())) {
            throw new BadRequestException("Can only check in for today's appointments");
        }

        appointment.setStatus(AppointmentStatus.CHECKED_IN);
        appointment.setCheckedInAt(Instant.now());

        // Add to queue
        Integer queueNumber = queueRepository.getNextQueueNumber(
                appointment.getDoctor().getId(), LocalDate.now());

        HospitalQueue queueEntry = HospitalQueue.builder()
                .appointment(appointment)
                .patient(appointment.getPatient())
                .doctor(appointment.getDoctor())
                .department(appointment.getDoctor().getDepartment())
                .queueNumber(queueNumber)
                .queueDate(LocalDate.now())
                .build();

        queueRepository.save(queueEntry);
        appointment = appointmentRepository.save(appointment);

        log.info("Patient {} checked in for appointment {}, queue number: {}", 
                appointment.getPatient().getId(), appointmentId, queueNumber);

        return mapToDTO(appointment);
    }

    @Transactional
    public AppointmentDTO cancelAppointment(UUID appointmentId, UUID cancelledById, String reason) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment", "id", appointmentId));

        if (appointment.getStatus() == AppointmentStatus.COMPLETED ||
            appointment.getStatus() == AppointmentStatus.CANCELLED) {
            throw new BadRequestException("Cannot cancel appointment with status: " + appointment.getStatus());
        }

        appointment.setStatus(AppointmentStatus.CANCELLED);
        appointment.setCancellationReason(reason);
        appointment.setCancelledAt(Instant.now());

        // Free up the time slot
        if (appointment.getTimeSlot() != null) {
            TimeSlot slot = appointment.getTimeSlot();
            slot.setIsAvailable(true);
            timeSlotRepository.save(slot);
        }

        // Remove from queue if checked in
        queueRepository.findByAppointmentId(appointmentId)
                .ifPresent(queueRepository::delete);

        appointment = appointmentRepository.save(appointment);
        log.info("Appointment {} cancelled", appointmentId);

        // Build DTO first (before async call to avoid Hibernate session race)
        AppointmentDTO dto = mapToDTO(appointment);

        // Send cancellation notification asynchronously (pass ID, not entity)
        notificationService.sendAppointmentCancellation(appointmentId);

        return dto;
    }

    @Transactional
    public AppointmentDTO startConsultation(UUID appointmentId) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment", "id", appointmentId));

        if (appointment.getStatus() != AppointmentStatus.CHECKED_IN && 
            appointment.getStatus() != AppointmentStatus.SCHEDULED) {
            throw new BadRequestException("Cannot start consultation for appointment with status: " + appointment.getStatus());
        }

        // If not checked in yet, check in first
        if (appointment.getStatus() == AppointmentStatus.SCHEDULED) {
            appointment.setCheckedInAt(Instant.now());
            
            // Add to queue if not already in queue
            if (appointment.getQueueEntry() == null) {
                Integer queueNumber = queueRepository.getNextQueueNumber(
                        appointment.getDoctor().getId(), LocalDate.now());

                HospitalQueue queueEntry = HospitalQueue.builder()
                        .appointment(appointment)
                        .patient(appointment.getPatient())
                        .doctor(appointment.getDoctor())
                        .department(appointment.getDoctor().getDepartment())
                        .queueNumber(queueNumber)
                        .queueDate(LocalDate.now())
                        .build();

                queueRepository.save(queueEntry);
            }
        }

        appointment.setStatus(AppointmentStatus.IN_PROGRESS);
        appointment.setConsultationStartedAt(Instant.now());

        // Update queue entry if exists
        queueRepository.findByAppointmentId(appointmentId)
                .ifPresent(queue -> {
                    queue.setStatus(com.hospital.api.enums.QueueStatus.IN_CONSULTATION);
                    queue.setConsultationStartedAt(Instant.now());
                    queueRepository.save(queue);
                });

        appointment = appointmentRepository.save(appointment);
        log.info("Consultation started for appointment {}", appointmentId);

        return mapToDTO(appointment);
    }

    @Transactional
    public AppointmentDTO completeConsultation(UUID appointmentId, String notes) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment", "id", appointmentId));

        if (appointment.getStatus() != AppointmentStatus.IN_PROGRESS &&
            appointment.getStatus() != AppointmentStatus.CHECKED_IN) {
            throw new BadRequestException("Cannot complete consultation for appointment with status: " + appointment.getStatus());
        }

        appointment.setStatus(AppointmentStatus.COMPLETED);
        appointment.setConsultationEndedAt(Instant.now());
        if (notes != null) {
            appointment.setNotes(notes);
        }

        // Update queue entry if exists
        queueRepository.findByAppointmentId(appointmentId)
                .ifPresent(queue -> {
                    queue.setStatus(com.hospital.api.enums.QueueStatus.COMPLETED);
                    queue.setConsultationEndedAt(Instant.now());
                    queueRepository.save(queue);
                });

        appointment = appointmentRepository.save(appointment);
        log.info("Consultation completed for appointment {}", appointmentId);

        return mapToDTO(appointment);
    }

    @Transactional
    public AppointmentDTO markNoShow(UUID appointmentId, String reason) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment", "id", appointmentId));

        if (appointment.getStatus() == AppointmentStatus.COMPLETED ||
            appointment.getStatus() == AppointmentStatus.NO_SHOW ||
            appointment.getStatus() == AppointmentStatus.CANCELLED) {
            throw new BadRequestException("Cannot mark as no-show for appointment with status: " + appointment.getStatus());
        }

        appointment.setStatus(AppointmentStatus.NO_SHOW);
        if (reason != null) {
            appointment.setNotes(reason);
        }

        // Free up the time slot
        if (appointment.getTimeSlot() != null) {
            TimeSlot slot = appointment.getTimeSlot();
            slot.setIsAvailable(true);
            timeSlotRepository.save(slot);
        }

        // Update queue entry if exists
        queueRepository.findByAppointmentId(appointmentId)
                .ifPresent(queue -> {
                    queue.setStatus(com.hospital.api.enums.QueueStatus.SKIPPED);
                    queueRepository.save(queue);
                });

        appointment = appointmentRepository.save(appointment);
        log.info("Appointment {} marked as no-show", appointmentId);

        return mapToDTO(appointment);
    }

    @Transactional(readOnly = true)
    public AppointmentDTO getAppointmentById(UUID id) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment", "id", id));
        return mapToDTO(appointment);
    }

    @Transactional(readOnly = true)
    public PageResponse<AppointmentDTO> getPatientAppointments(UUID patientId, Pageable pageable) {
        Page<Appointment> page = appointmentRepository.findByPatientId(patientId, pageable);
        return buildPageResponse(page);
    }

    @Transactional(readOnly = true)
    public PageResponse<AppointmentDTO> getDoctorAppointments(UUID doctorId, Pageable pageable) {
        Page<Appointment> page = appointmentRepository.findByDoctorId(doctorId, pageable);
        return buildPageResponse(page);
    }

    @Transactional(readOnly = true)
    public List<AppointmentDTO> getDoctorAppointmentsForDate(UUID doctorId, LocalDate date) {
        // Get regular appointments
        List<AppointmentDTO> appointments = appointmentRepository.findByDoctorIdAndDate(doctorId, date).stream()
                .map(this::mapToDTO)
                .collect(java.util.stream.Collectors.toCollection(java.util.ArrayList::new));

        // Get walk-in queue entries without appointments
        List<HospitalQueue> walkIns = queueRepository.findWalkInsByDoctorIdAndDate(doctorId, date);
        
        // Map walk-ins to AppointmentDTO for unified display
        for (HospitalQueue walkIn : walkIns) {
            AppointmentDTO walkInDto = mapWalkInToDTO(walkIn);
            appointments.add(walkInDto);
        }

        // Sort by start time / check-in time
        appointments.sort((a, b) -> {
            LocalTime timeA = a.getStartTime() != null ? a.getStartTime() : LocalTime.of(0, 0);
            LocalTime timeB = b.getStartTime() != null ? b.getStartTime() : LocalTime.of(0, 0);
            return timeA.compareTo(timeB);
        });
        for (AppointmentDTO dto : appointments) {
            dto.setActiveTreatmentStageSummary(
            patientMedicalRecordService.getActiveTreatmentStageSummary(dto.getPatientId()).orElse(null));
        }
        return appointments;
    }

    @Transactional(readOnly = true)
    public List<AppointmentDTO> getUpcomingAppointmentsForAdmin(LocalDate fromDate, LocalDate toDate) {
        List<Appointment> list = appointmentRepository.findByDateRange(fromDate, toDate);
        List<AppointmentDTO> dtos = list.stream()
                .filter(a -> a.getStatus() == AppointmentStatus.SCHEDULED)
                .map(this::mapToDTO)
                .toList();
        for (AppointmentDTO dto : dtos) {
            dto.setActiveTreatmentStageSummary(
                    patientMedicalRecordService.getActiveTreatmentStageSummary(dto.getPatientId()).orElse(null));
        }
        return dtos;
    }

    /**
     * Map a walk-in queue entry to AppointmentDTO for unified display
     */
    private AppointmentDTO mapWalkInToDTO(HospitalQueue walkIn) {
        // Convert queue status to appointment status
        AppointmentStatus status;
        switch (walkIn.getStatus()) {
            case WAITING:
                status = AppointmentStatus.CHECKED_IN;
                break;
            case CALLED:
                status = AppointmentStatus.CHECKED_IN;
                break;
            case IN_CONSULTATION:
                status = AppointmentStatus.IN_PROGRESS;
                break;
            case COMPLETED:
                status = AppointmentStatus.COMPLETED;
                break;
            case SKIPPED:
                status = AppointmentStatus.NO_SHOW;
                break;
            default:
                status = AppointmentStatus.SCHEDULED;
        }

        // Use check-in time as start time
        LocalTime startTime = walkIn.getCheckInTime() != null 
                ? LocalTime.ofInstant(walkIn.getCheckInTime(), java.time.ZoneId.systemDefault())
                : LocalTime.of(9, 0);

        return AppointmentDTO.builder()
                .id(walkIn.getId()) // Use queue ID as identifier
                .patientId(walkIn.getPatient().getId())
                .patientName(walkIn.getPatient().getFullName())
                .patientMrn(walkIn.getPatient().getMedicalRecordNumber())
                .doctorId(walkIn.getDoctor().getId())
                .doctorName(walkIn.getDoctor().getFullName())
                .doctorSpecialization(walkIn.getDoctor().getSpecialization())
                .departmentName(walkIn.getDepartment().getName())
                .appointmentDate(walkIn.getQueueDate())
                .startTime(startTime)
                .endTime(startTime.plusMinutes(15)) // Default 15 min
                .status(status)
                .reasonForVisit(walkIn.getChiefComplaint() != null ? walkIn.getChiefComplaint().getName() : "Walk-in")
                .notes("Walk-in Patient")
                .queueNumber(walkIn.getQueueNumber())
                .queueStatus(walkIn.getStatus())
                .checkedInAt(walkIn.getCheckInTime())
                .consultationStartedAt(walkIn.getConsultationStartedAt())
                .consultationEndedAt(walkIn.getConsultationEndedAt())
                .isWalkIn(true)
                .activeTreatmentStageSummary(patientMedicalRecordService.getActiveTreatmentStageSummary(walkIn.getPatient().getId()).orElse(null))
                .build();
    }

    @Transactional
    public AppointmentDTO scheduleFollowUpAppointment(
            UUID doctorId,
            UUID patientId,
            UUID currentAppointmentId,
            LocalDate followUpDate,
            LocalTime startTime,
            String reason) {
        
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "id", doctorId));

        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "id", patientId));

        Appointment currentAppointment = null;
        if (currentAppointmentId != null) {
            currentAppointment = appointmentRepository.findById(currentAppointmentId).orElse(null);
        }

        // Check for conflicts
        List<Appointment> conflicts = appointmentRepository.findConflictingAppointments(
                doctor.getId(),
                followUpDate,
                startTime,
                startTime.plusMinutes(doctor.getAvgConsultationTimeMinutes())
        );

        if (!conflicts.isEmpty()) {
            throw new ConflictException("This time slot is already booked");
        }

        // Check max patients per day
        long appointmentsCount = appointmentRepository.countByDoctorAndDate(
                doctor.getId(), followUpDate);
        if (appointmentsCount >= doctor.getMaxPatientsPerDay()) {
            throw new BadRequestException("Doctor has reached maximum appointments for this day");
        }

        Appointment followUpAppointment = Appointment.builder()
                .patient(patient)
                .doctor(doctor)
                .appointmentDate(followUpDate)
                .startTime(startTime)
                .endTime(startTime.plusMinutes(doctor.getAvgConsultationTimeMinutes()))
                .status(AppointmentStatus.SCHEDULED)
                .reasonForVisit(reason != null ? reason : "Follow-up appointment")
                .notes(currentAppointment != null ? 
                        "Follow-up from appointment on " + currentAppointment.getAppointmentDate() : null)
                .build();

        followUpAppointment = appointmentRepository.save(followUpAppointment);
        log.info("Follow-up appointment scheduled: {} for patient {} with doctor {} (linked to appointment {})", 
                followUpAppointment.getId(), patient.getId(), doctor.getId(), currentAppointmentId);

        AppointmentDTO dto = mapToDTO(followUpAppointment);
        notificationService.sendAppointmentConfirmation(followUpAppointment.getId());

        return dto;
    }

    @Transactional(readOnly = true)
    public java.util.Map<String, Object> suggestFollowUpSlot(UUID doctorId, LocalDate startFromDate) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "id", doctorId));

        LocalDate date = startFromDate != null ? startFromDate : LocalDate.now().plusDays(1);

        for (int dayOffset = 0; dayOffset < 30; dayOffset++) {
            LocalDate candidateDate = date.plusDays(dayOffset);
            if (candidateDate.getDayOfWeek() == java.time.DayOfWeek.SUNDAY) continue;

            List<TimeSlot> slots = timeSlotRepository.findAvailableByDoctorIdAndDate(doctorId, candidateDate);
            if (slots.isEmpty()) {
                var dayOfWeek = com.hospital.api.enums.DayOfWeek.valueOf(candidateDate.getDayOfWeek().name());
                var availabilities = doctor.getAvailabilities().stream()
                    .filter(a -> a.getDayOfWeek() == dayOfWeek && a.getIsActive())
                    .toList();
                if (availabilities.isEmpty()) continue;
                for (var avail : availabilities) {
                    LocalTime currentTime = avail.getStartTime();
                    while (currentTime.plusMinutes(avail.getSlotDurationMinutes()).isBefore(avail.getEndTime())
                            || currentTime.plusMinutes(avail.getSlotDurationMinutes()).equals(avail.getEndTime())) {
                        List<Appointment> conflicts = appointmentRepository.findConflictingAppointments(
                            doctorId, candidateDate, currentTime,
                            currentTime.plusMinutes(avail.getSlotDurationMinutes()));
                        if (conflicts.isEmpty()) {
                            java.util.Map<String, Object> result = new java.util.LinkedHashMap<>();
                            result.put("date", candidateDate.toString());
                            result.put("startTime", currentTime.toString());
                            result.put("endTime", currentTime.plusMinutes(avail.getSlotDurationMinutes()).toString());
                            result.put("doctorId", doctorId.toString());
                            result.put("doctorName", doctor.getFullName());
                            return result;
                        }
                        currentTime = currentTime.plusMinutes(avail.getSlotDurationMinutes());
                    }
                }
                continue;
            }

            for (TimeSlot slot : slots) {
                if (!slot.getIsAvailable() || slot.getIsBlocked()) continue;
                java.util.Map<String, Object> result = new java.util.LinkedHashMap<>();
                result.put("date", candidateDate.toString());
                result.put("startTime", slot.getStartTime().toString());
                result.put("endTime", slot.getEndTime().toString());
                result.put("doctorId", doctorId.toString());
                result.put("doctorName", doctor.getFullName());
                return result;
            }
        }

        return java.util.Map.of("message", "No available slots found in the next 30 days");
    }

    @Transactional(readOnly = true)
    public List<AppointmentDTO> getTodayScheduledForAdmin() {
        return appointmentRepository.findByDateAndStatus(LocalDate.now(), AppointmentStatus.SCHEDULED)
                .stream().map(this::mapToDTO).toList();
    }

    private AppointmentDTO mapToDTO(Appointment appointment) {
        Integer queueNumber = null;
        QueueStatus queueStatus = null;
        if (appointment.getQueueEntry() != null) {
            queueNumber = appointment.getQueueEntry().getQueueNumber();
            queueStatus = appointment.getQueueEntry().getStatus();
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
                .queueStatus(queueStatus)
                .checkedInAt(appointment.getCheckedInAt())
                .consultationStartedAt(appointment.getConsultationStartedAt())
                .consultationEndedAt(appointment.getConsultationEndedAt())
                .activeTreatmentStageSummary(patientMedicalRecordService.getActiveTreatmentStageSummary(appointment.getPatient().getId()).orElse(null))
                .build();
    }

    private PageResponse<AppointmentDTO> buildPageResponse(Page<Appointment> page) {
        return PageResponse.<AppointmentDTO>builder()
                .content(page.getContent().stream().map(this::mapToDTO).toList())
                .page(page.getNumber())
                .size(page.getSize())
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .first(page.isFirst())
                .last(page.isLast())
                .build();
    }
}
