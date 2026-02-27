package com.hospital.api.service;

import com.hospital.api.dto.queue.QueueEntryDTO;
import com.hospital.api.entity.Appointment;
import com.hospital.api.entity.HospitalQueue;
import com.hospital.api.enums.AppointmentStatus;
import com.hospital.api.enums.QueueStatus;
import com.hospital.api.exception.BadRequestException;
import com.hospital.api.exception.ResourceNotFoundException;
import com.hospital.api.repository.AppointmentRepository;
import com.hospital.api.repository.CaseReassignmentRepository;
import com.hospital.api.repository.HospitalQueueRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.hospital.api.dto.treatment.ActiveTreatmentStageSummaryDTO;
import com.hospital.api.repository.TreatmentPlanRepository;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class QueueService {

    private final HospitalQueueRepository queueRepository;
    private final AppointmentRepository appointmentRepository;
    private final CaseReassignmentRepository caseReassignmentRepository;
    private final NotificationService notificationService;
    private final PatientMedicalRecordService patientMedicalRecordService;
    @Transactional(readOnly = true)
    public List<QueueEntryDTO> getDoctorQueue(UUID doctorId, LocalDate date) {
        return queueRepository.findByDoctorIdAndDate(doctorId, date).stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<QueueEntryDTO> getDoctorWaitingQueue(UUID doctorId) {
        return queueRepository.findByDoctorIdAndDateAndStatus(doctorId, LocalDate.now(), QueueStatus.WAITING).stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<QueueEntryDTO> getDepartmentQueue(UUID departmentId, LocalDate date) {
        return queueRepository.findByDepartmentIdAndDate(departmentId, date).stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<QueueEntryDTO> getAllQueuesForDate(LocalDate date) {
        return queueRepository.findByQueueDate(date).stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public QueueEntryDTO getPatientQueueStatus(UUID patientId) {
        List<HospitalQueue> queues = queueRepository.findAllByPatientIdAndDate(patientId, LocalDate.now());
        if (queues.isEmpty()) {
            throw new ResourceNotFoundException("Queue entry not found for patient today");
        }
        // Prefer the "active" queue (not REFERRED_OUT) so the patient sees where they are currently waiting/in consultation
        HospitalQueue queue = queues.stream()
                .filter(q -> q.getStatus() != QueueStatus.REFERRED_OUT)
                .findFirst()
                .orElse(queues.get(0));
        return mapToDTO(queue);
    }

    @Transactional
    public QueueEntryDTO callNextPatient(UUID doctorId) {
        HospitalQueue nextInQueue = queueRepository.findNextInQueue(doctorId, LocalDate.now())
                .orElseThrow(() -> new BadRequestException("No patients waiting in queue"));

        nextInQueue.setStatus(QueueStatus.CALLED);
        nextInQueue.setCalledAt(Instant.now());

        // Calculate actual wait time
        if (nextInQueue.getCheckInTime() != null) {
            long waitMinutes = Duration.between(nextInQueue.getCheckInTime(), Instant.now()).toMinutes();
            nextInQueue.setActualWaitMinutes((int) waitMinutes);
        }

        nextInQueue = queueRepository.save(nextInQueue);
        log.info("Called patient {} (queue #{}) for doctor {}", 
                nextInQueue.getPatient().getId(), nextInQueue.getQueueNumber(), doctorId);

        // Send notification to patient
                // Resolve notification data in this transaction so async doesn't touch the entity
        UUID patientUserId = nextInQueue.getPatient().getUser().getId();
        String doctorFullName = nextInQueue.getDoctor().getFullName();
        notificationService.sendQueueCallNotification(
                nextInQueue.getId(),
                nextInQueue.getQueueNumber(),
                patientUserId,
                doctorFullName);

         return mapToDTO(nextInQueue);
    }

    @Transactional
    public QueueEntryDTO callPatient(UUID queueId) {
        HospitalQueue queue = queueRepository.findById(queueId)
                .orElseThrow(() -> new ResourceNotFoundException("Queue entry", "id", queueId));

        if (queue.getStatus() != QueueStatus.WAITING) {
            throw new BadRequestException("Cannot call patient with queue status: " + queue.getStatus());
        }

        queue.setStatus(QueueStatus.CALLED);
        queue.setCalledAt(Instant.now());

        // Calculate actual wait time
        if (queue.getCheckInTime() != null) {
            long waitMinutes = Duration.between(queue.getCheckInTime(), Instant.now()).toMinutes();
            queue.setActualWaitMinutes((int) waitMinutes);
        }

       queue = queueRepository.save(queue);
        log.info("Called patient {} (queue #{}) by direct call",
                queue.getPatient().getId(), queue.getQueueNumber());

        // Resolve all notification data in this transaction so async method doesn't touch the entity
        UUID patientUserId = queue.getPatient().getUser().getId();
        String doctorFullName = queue.getDoctor().getFullName();
        notificationService.sendQueueCallNotification(queue.getId(), queue.getQueueNumber(), patientUserId, doctorFullName);

        return mapToDTO(queue);
    }

    @Transactional
    public QueueEntryDTO startConsultation(UUID queueId) {
        HospitalQueue queue = queueRepository.findById(queueId)
                .orElseThrow(() -> new ResourceNotFoundException("Queue entry", "id", queueId));

        if (queue.getStatus() != QueueStatus.CALLED && queue.getStatus() != QueueStatus.WAITING) {
            throw new BadRequestException("Cannot start consultation for queue with status: " + queue.getStatus());
        }

        queue.setStatus(QueueStatus.IN_CONSULTATION);
        queue.setConsultationStartedAt(Instant.now());

        // Update appointment if exists (not for walk-ins)
        if (queue.getAppointment() != null) {
            Appointment appointment = queue.getAppointment();
            appointment.setStatus(AppointmentStatus.IN_PROGRESS);
            appointment.setConsultationStartedAt(Instant.now());
            appointmentRepository.save(appointment);
        }

        queue = queueRepository.save(queue);

        // If this is a referred case, mark reassignment as WITH_SECOND_DOCTOR
        if (queue.getAppointment() != null) {
            caseReassignmentRepository.findByReferredAppointmentId(queue.getAppointment().getId())
                    .filter(r -> r.getStatus() == com.hospital.api.enums.ReassignmentStatus.REFERRED)
                    .ifPresent(r -> {
                        r.setStatus(com.hospital.api.enums.ReassignmentStatus.WITH_SECOND_DOCTOR);
                        caseReassignmentRepository.save(r);
                    });
        }

        log.info("Consultation started for queue entry {} (walk-in: {})", queueId, queue.getIsWalkIn());

        return mapToDTO(queue);
    }

    @Transactional
    public QueueEntryDTO completeConsultation(UUID queueId, String notes) {
        HospitalQueue queue = queueRepository.findById(queueId)
                .orElseThrow(() -> new ResourceNotFoundException("Queue entry", "id", queueId));

        if (queue.getStatus() != QueueStatus.IN_CONSULTATION
                && queue.getStatus() != QueueStatus.SENT_TO_LAB
                && queue.getStatus() != QueueStatus.LAB_REPORTS_READY) {
            throw new BadRequestException("Cannot complete consultation for queue with status: " + queue.getStatus());
        }

        queue.setStatus(QueueStatus.COMPLETED);
        queue.setConsultationEndedAt(Instant.now());

        // Update appointment if exists (not for walk-ins)
        if (queue.getAppointment() != null) {
            Appointment appointment = queue.getAppointment();
            appointment.setStatus(AppointmentStatus.COMPLETED);
            appointment.setConsultationEndedAt(Instant.now());
            if (notes != null) {
                appointment.setNotes(notes);
            }
            appointmentRepository.save(appointment);
        }

        queue = queueRepository.save(queue);
        log.info("Consultation completed for queue entry {} (walk-in: {})", queueId, queue.getIsWalkIn());

        return mapToDTO(queue);
    }

    @Transactional
    public QueueEntryDTO skipPatient(UUID queueId, String reason) {
        HospitalQueue queue = queueRepository.findById(queueId)
                .orElseThrow(() -> new ResourceNotFoundException("Queue entry", "id", queueId));

        if (queue.getStatus() != QueueStatus.WAITING && queue.getStatus() != QueueStatus.CALLED) {
            throw new BadRequestException("Cannot skip patient with queue status: " + queue.getStatus());
        }

        queue.setStatus(QueueStatus.SKIPPED);

        // Update appointment if exists (not for walk-ins)
        if (queue.getAppointment() != null) {
            Appointment appointment = queue.getAppointment();
            appointment.setStatus(AppointmentStatus.NO_SHOW);
            appointment.setNotes(reason);
            appointmentRepository.save(appointment);
        }

        queue = queueRepository.save(queue);
        log.info("Patient skipped for queue entry {} (walk-in: {})", queueId, queue.getIsWalkIn());

        return mapToDTO(queue);
    }
    /**
     * Mark a called patient as not available: move them back to waiting queue (CALLED → WAITING)
     * so they can be called again later. Does not change appointment status.
     */
    @Transactional
    public QueueEntryDTO patientNotAvailable(UUID queueId) {
        HospitalQueue queue = queueRepository.findById(queueId)
                .orElseThrow(() -> new ResourceNotFoundException("Queue entry", "id", queueId));

        if (queue.getStatus() != QueueStatus.CALLED) {
            throw new BadRequestException("Only a called patient can be marked as not available. Current status: " + queue.getStatus());
        }

        queue.setStatus(QueueStatus.WAITING);
        queue.setCalledAt(null);
        queue.setActualWaitMinutes(null);
        queue = queueRepository.save(queue);
        log.info("Patient {} (queue #{}): marked not available, moved back to waiting", queue.getPatient().getId(), queue.getQueueNumber());

        return mapToDTO(queue);
    }
    @Transactional(readOnly = true)
    public long getWaitingCount(UUID doctorId) {
        return queueRepository.countWaitingByDoctorAndDate(doctorId, LocalDate.now());
    }

    @Transactional(readOnly = true)
    public long getDepartmentWaitingCount(UUID departmentId) {
        return queueRepository.countWaitingByDepartmentAndDate(departmentId, LocalDate.now());
    }

    private QueueEntryDTO mapToDTO(HospitalQueue queue) {
        // Handle walk-in entries (no appointment)
        UUID appointmentId = null;
        String reasonForVisit = queue.getReasonForVisit(); // Use queue's reason for walk-ins
        
        if (queue.getAppointment() != null) {
            appointmentId = queue.getAppointment().getId();
            // For appointment-based entries, prefer appointment's reason if queue's is null
            if (reasonForVisit == null || reasonForVisit.isBlank()) {
                reasonForVisit = queue.getAppointment().getReasonForVisit();
            }
        }
        
        // Chief complaint info (for walk-ins)
        UUID chiefComplaintId = null;
        String chiefComplaintName = null;
        if (queue.getChiefComplaint() != null) {
            chiefComplaintId = queue.getChiefComplaint().getId();
            chiefComplaintName = queue.getChiefComplaint().getName();
        }
        ActiveTreatmentStageSummaryDTO stageSummary = patientMedicalRecordService.getActiveTreatmentStageSummary(queue.getPatient().getId()).orElse(null);
        return QueueEntryDTO.builder()
                .id(queue.getId())
                .appointmentId(appointmentId)
                .patientId(queue.getPatient().getId())
                .patientName(queue.getPatient().getFullName())
                .patientMrn(queue.getPatient().getMedicalRecordNumber())
                .doctorId(queue.getDoctor().getId())
                .doctorName(queue.getDoctor().getFullName())
                .departmentId(queue.getDepartment().getId())
                .departmentName(queue.getDepartment().getName())
                .queueNumber(queue.getQueueNumber())
                .queueDate(queue.getQueueDate())
                .status(queue.getStatus())
                .priority(queue.getPriority())
                .checkInTime(queue.getCheckInTime())
                .calledAt(queue.getCalledAt())
                .consultationEndedAt(queue.getConsultationEndedAt())
                .estimatedWaitMinutes(queue.getEstimatedWaitMinutes())
                .reasonForVisit(reasonForVisit)
                .isWalkIn(queue.getIsWalkIn())
                .visitType(queue.getVisitType())
                .chiefComplaintId(chiefComplaintId)
                .chiefComplaintName(chiefComplaintName)
                .activeTreatmentStageSummary(stageSummary)
                .build();
    }
}
