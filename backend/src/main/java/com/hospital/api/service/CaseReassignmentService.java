package com.hospital.api.service;

import com.hospital.api.dto.reassignment.CaseReassignmentDTO;
import com.hospital.api.dto.reassignment.ReassignCaseRequest;
import com.hospital.api.dto.reassignment.SendBackRequest;
import com.hospital.api.entity.*;
import com.hospital.api.enums.AppointmentStatus;
import com.hospital.api.enums.QueueStatus;
import com.hospital.api.enums.ReassignmentStatus;
import com.hospital.api.exception.BadRequestException;
import com.hospital.api.exception.ResourceNotFoundException;
import com.hospital.api.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class CaseReassignmentService {

    private final CaseReassignmentRepository reassignmentRepository;
    private final AppointmentRepository appointmentRepository;
    private final HospitalQueueRepository queueRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;

    /**
     * First doctor reassigns current case to another doctor.
     * Source queue is set to REFERRED_OUT; a new appointment and queue entry are created for the second doctor.
     */
    @Transactional
    public CaseReassignmentDTO reassignCase(UUID fromDoctorId, ReassignCaseRequest request) {
        Appointment sourceAppointment = appointmentRepository.findById(request.getAppointmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Appointment", "id", request.getAppointmentId()));

        if (!sourceAppointment.getDoctor().getId().equals(fromDoctorId)) {
            throw new BadRequestException("Only the attending doctor can reassign this case");
        }

        if (sourceAppointment.getStatus() != AppointmentStatus.IN_PROGRESS && sourceAppointment.getStatus() != AppointmentStatus.CHECKED_IN) {
            throw new BadRequestException("Only IN_PROGRESS or CHECKED_IN appointments can be reassigned");
        }

        HospitalQueue sourceQueue = sourceAppointment.getQueueEntry();
        if (sourceQueue == null) {
            throw new BadRequestException("Appointment must be in queue to reassign");
        }

        QueueStatus allowed = sourceQueue.getStatus();
        if (allowed != QueueStatus.IN_CONSULTATION && allowed != QueueStatus.SENT_TO_LAB && allowed != QueueStatus.LAB_REPORTS_READY) {
            throw new BadRequestException("Case can only be reassigned when in consultation or lab workflow. Current status: " + allowed);
        }

        if (reassignmentRepository.findBySourceAppointmentId(sourceAppointment.getId()).isPresent()) {
            throw new BadRequestException("This case is already referred");
        }

        Doctor toDoctor = doctorRepository.findById(request.getToDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "id", request.getToDoctorId()));

        if (toDoctor.getId().equals(fromDoctorId)) {
            throw new BadRequestException("Cannot reassign to the same doctor");
        }

        Doctor fromDoctor = sourceAppointment.getDoctor();
        Patient patient = sourceAppointment.getPatient();
        LocalDate today = LocalDate.now();
        LocalTime now = LocalTime.now();
        int mins = toDoctor.getAvgConsultationTimeMinutes() != null ? toDoctor.getAvgConsultationTimeMinutes() : 15;
        LocalTime endTime = now.plusMinutes(mins);

        String reasonForVisit = "Referred from Dr. " + fromDoctor.getFullName() + ": " + request.getReason();

        Appointment referredAppointment = Appointment.builder()
                .patient(patient)
                .doctor(toDoctor)
                .appointmentDate(today)
                .startTime(now)
                .endTime(endTime)
                .status(AppointmentStatus.CHECKED_IN)
                .reasonForVisit(reasonForVisit)
                .notes("Case reassignment from Dr. " + fromDoctor.getFullName())
                .checkedInAt(Instant.now())
                .build();
        referredAppointment = appointmentRepository.save(referredAppointment);

        Integer nextQueueNumber = queueRepository.getNextQueueNumber(toDoctor.getId(), today);
        HospitalQueue referredQueue = HospitalQueue.builder()
                .appointment(referredAppointment)
                .patient(patient)
                .doctor(toDoctor)
                .department(toDoctor.getDepartment())
                .queueNumber(nextQueueNumber)
                .queueDate(today)
                .status(QueueStatus.WAITING)
                .reasonForVisit(reasonForVisit)
                .checkInTime(Instant.now())
                .isWalkIn(false)
                .build();
        referredQueue = queueRepository.save(referredQueue);

        CaseReassignment reassignment = CaseReassignment.builder()
                .sourceAppointment(sourceAppointment)
                .sourceQueue(sourceQueue)
                .fromDoctor(fromDoctor)
                .toDoctor(toDoctor)
                .reasonForReassignment(request.getReason())
                .sourceStatusAtReassignment(sourceQueue.getStatus().name())
                .referredAppointment(referredAppointment)
                .referredQueue(referredQueue)
                .status(ReassignmentStatus.REFERRED)
                .build();
        reassignment = reassignmentRepository.save(reassignment);

        sourceQueue.setStatus(QueueStatus.REFERRED_OUT);
        queueRepository.save(sourceQueue);

        log.info("Case reassigned: appointment {} from Dr. {} to Dr. {}", sourceAppointment.getId(), fromDoctor.getFullName(), toDoctor.getFullName());
        return mapToDTO(reassignment);
    }

    /**
     * Second doctor completes the referred case (generates exit summary and completes). First doctor's case is auto-closed.
     */
    @Transactional
    public void completeBySecondDoctor(UUID referredAppointmentId, UUID exitSummaryId, UUID doctorId) {
        CaseReassignment reassignment = reassignmentRepository.findByReferredAppointmentId(referredAppointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Reassignment", "referredAppointmentId", referredAppointmentId));

        if (!reassignment.getToDoctor().getId().equals(doctorId)) {
            throw new BadRequestException("Only the assigned doctor can complete this referred case");
        }

        if (reassignment.getStatus() != ReassignmentStatus.REFERRED && reassignment.getStatus() != ReassignmentStatus.WITH_SECOND_DOCTOR) {
            throw new BadRequestException("Referred case cannot be completed in current status: " + reassignment.getStatus());
        }

        // Complete referred appointment and queue via existing logic (call CaseCompletionService or duplicate minimal logic)
        Appointment referred = reassignment.getReferredAppointment();
        referred.setStatus(AppointmentStatus.COMPLETED);
        referred.setConsultationEndedAt(Instant.now());
        referred.setCaseCompletedAt(Instant.now());
        appointmentRepository.save(referred);

        HospitalQueue referredQueue = reassignment.getReferredQueue();
        referredQueue.setStatus(QueueStatus.COMPLETED);
        referredQueue.setConsultationEndedAt(Instant.now());
        queueRepository.save(referredQueue);

        reassignment.setStatus(ReassignmentStatus.COMPLETED_BY_SECOND);
        reassignmentRepository.save(reassignment);

        // Auto-close first doctor's case (no exit summary)
        Appointment sourceAppointment = reassignment.getSourceAppointment();
        sourceAppointment.setStatus(AppointmentStatus.COMPLETED);
        sourceAppointment.setConsultationEndedAt(Instant.now());
        sourceAppointment.setCaseCompletedAt(Instant.now());
        appointmentRepository.save(sourceAppointment);

        HospitalQueue sourceQueue = reassignment.getSourceQueue();
        sourceQueue.setStatus(QueueStatus.COMPLETED);
        sourceQueue.setConsultationEndedAt(Instant.now());
        queueRepository.save(sourceQueue);

        log.info("Referred case completed by second doctor; source appointment {} auto-closed", sourceAppointment.getId());
    }

    /**
     * Second doctor sends the case back to the first doctor with notes. First doctor's queue returns to IN_CONSULTATION.
     */
    @Transactional
    public void sendBackToFirstDoctor(UUID referredAppointmentId, SendBackRequest request, UUID doctorId) {
        CaseReassignment reassignment = reassignmentRepository.findByReferredAppointmentId(referredAppointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Reassignment", "referredAppointmentId", referredAppointmentId));

        if (!reassignment.getToDoctor().getId().equals(doctorId)) {
            throw new BadRequestException("Only the assigned doctor can send this case back");
        }

        if (reassignment.getStatus() != ReassignmentStatus.REFERRED && reassignment.getStatus() != ReassignmentStatus.WITH_SECOND_DOCTOR) {
            throw new BadRequestException("Case cannot be sent back in current status: " + reassignment.getStatus());
        }

        reassignment.setStatus(ReassignmentStatus.SENT_BACK);
        reassignment.setSecondDoctorNotes(request.getNotes());
        reassignment.setSentBackAt(Instant.now());
        reassignmentRepository.save(reassignment);

        // Close referred appointment and queue (second doctor's side)
        Appointment referred = reassignment.getReferredAppointment();
        referred.setStatus(AppointmentStatus.COMPLETED);
        referred.setConsultationEndedAt(Instant.now());
        referred.setNotes((referred.getNotes() != null ? referred.getNotes() + "\n" : "") + "Sent back to first doctor: " + request.getNotes());
        appointmentRepository.save(referred);

        HospitalQueue referredQueue = reassignment.getReferredQueue();
        referredQueue.setStatus(QueueStatus.COMPLETED);
        referredQueue.setConsultationEndedAt(Instant.now());
        queueRepository.save(referredQueue);

        // Reopen first doctor's queue so he sees the case again
        HospitalQueue sourceQueue = reassignment.getSourceQueue();
        sourceQueue.setStatus(QueueStatus.IN_CONSULTATION);
        queueRepository.save(sourceQueue);

        log.info("Case sent back to first doctor from referred appointment {}", referredAppointmentId);
    }

    /**
     * First doctor closes the case after receiving send-back (generates exit summary and completes).
     */
    @Transactional
    public void closeByFirstDoctorAfterSendBack(UUID sourceAppointmentId, UUID exitSummaryId, UUID doctorId) {
        CaseReassignment reassignment = reassignmentRepository.findBySourceAppointmentId(sourceAppointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Reassignment", "sourceAppointmentId", sourceAppointmentId));

        if (!reassignment.getFromDoctor().getId().equals(doctorId)) {
            throw new BadRequestException("Only the referring doctor can close this case after send-back");
        }

        if (reassignment.getStatus() != ReassignmentStatus.SENT_BACK) {
            throw new BadRequestException("Case can only be closed after send-back when status is SENT_BACK. Current: " + reassignment.getStatus());
        }

        reassignment.setStatus(ReassignmentStatus.CLOSED_BY_FIRST);
        reassignment.setCompletedByFirstAt(Instant.now());
        reassignmentRepository.save(reassignment);

        // Actual completion of appointment and queue is done by CaseCompletionService.completeCase
        // This method only updates reassignment status; caller must call completeCase after.
        log.info("Reassignment closed by first doctor for appointment {}", sourceAppointmentId);
    }

    @Transactional(readOnly = true)
    public List<CaseReassignmentDTO> getMyReferredOutCases(UUID doctorId) {
        List<ReassignmentStatus> statuses = List.of(ReassignmentStatus.REFERRED, ReassignmentStatus.WITH_SECOND_DOCTOR, ReassignmentStatus.SENT_BACK);
        return reassignmentRepository.findByFromDoctorIdAndStatusIn(doctorId, statuses).stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CaseReassignmentDTO> getReferredToMe(UUID doctorId) {
        List<ReassignmentStatus> statuses = List.of(ReassignmentStatus.REFERRED, ReassignmentStatus.WITH_SECOND_DOCTOR);
        return reassignmentRepository.findByToDoctorIdAndStatusIn(doctorId, statuses).stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public CaseReassignmentDTO getBySourceAppointmentId(UUID sourceAppointmentId) {
        return reassignmentRepository.findBySourceAppointmentId(sourceAppointmentId)
                .map(this::mapToDTO)
                .orElse(null);
    }

    @Transactional(readOnly = true)
    public CaseReassignmentDTO getByReferredAppointmentId(UUID referredAppointmentId) {
        return reassignmentRepository.findByReferredAppointmentId(referredAppointmentId)
                .map(this::mapToDTO)
                .orElse(null);
    }

    /** Admin: list all active reassignments (not yet completed or closed). */
    @Transactional(readOnly = true)
    public List<CaseReassignmentDTO> getAllActiveReassignments() {
        List<ReassignmentStatus> statuses = List.of(
                ReassignmentStatus.REFERRED,
                ReassignmentStatus.WITH_SECOND_DOCTOR,
                ReassignmentStatus.SENT_BACK
        );
        return reassignmentRepository.findAllByStatusIn(statuses).stream()
                .map(this::mapToDTO)
                .toList();
    }

    private CaseReassignmentDTO mapToDTO(CaseReassignment r) {
        Appointment source = r.getSourceAppointment();
        return CaseReassignmentDTO.builder()
                .id(r.getId())
                .sourceAppointmentId(r.getSourceAppointment().getId())
                .sourceQueueId(r.getSourceQueue().getId())
                .fromDoctorId(r.getFromDoctor().getId())
                .fromDoctorName(r.getFromDoctor().getFullName())
                .toDoctorId(r.getToDoctor().getId())
                .toDoctorName(r.getToDoctor().getFullName())
                .reasonForReassignment(r.getReasonForReassignment())
                .sourceStatusAtReassignment(r.getSourceStatusAtReassignment())
                .referredAppointmentId(r.getReferredAppointment().getId())
                .referredQueueId(r.getReferredQueue().getId())
                .status(r.getStatus())
                .secondDoctorNotes(r.getSecondDoctorNotes())
                .sentBackAt(r.getSentBackAt())
                .completedByFirstAt(r.getCompletedByFirstAt())
                .createdAt(r.getCreatedAt())
                .patientId(source.getPatient().getId())
                .patientName(source.getPatient().getFullName())
                .patientMrn(source.getPatient().getMedicalRecordNumber())
                .build();
    }
}
