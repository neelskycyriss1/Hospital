package com.hospital.api.service;

import com.hospital.api.dto.common.PageResponse;
import com.hospital.api.dto.notification.NotificationDTO;
import com.hospital.api.entity.*;
import com.hospital.api.enums.NotificationStatus;
import com.hospital.api.enums.NotificationType;
import com.hospital.api.repository.AppointmentRepository;
import com.hospital.api.repository.ExitSummaryRepository;
import com.hospital.api.repository.LabOrderRepository;
import com.hospital.api.repository.NotificationRepository;
import com.hospital.api.repository.PatientRepository;
import com.hospital.api.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Propagation;
import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final WhatsAppService whatsAppService;
    private final AppointmentRepository appointmentRepository;
    private final ExitSummaryRepository exitSummaryRepository;
    private final LabOrderRepository labOrderRepository;
    private final PatientRepository patientRepository;

    @Async
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void sendAppointmentConfirmation(UUID appointmentId) {
        Appointment appointment = appointmentRepository.findByIdWithPatientUserAndDoctor(appointmentId).orElse(null);
        if (appointment == null) {
            log.warn("Cannot send confirmation notification: appointment {} not found", appointmentId);
            return;
        }

        User user = appointment.getPatient().getUser();

        Map<String, Object> data = new HashMap<>();
        data.put("appointmentId", appointment.getId().toString());
        data.put("doctorName", appointment.getDoctor().getFullName());
        data.put("date", appointment.getAppointmentDate().toString());
        data.put("time", appointment.getStartTime().toString());

        Notification notification = Notification.builder()
                .user(user)
                .type(NotificationType.IN_APP)
                .title("Appointment Confirmed")
                .message(String.format("Your appointment with Dr. %s on %s at %s has been confirmed.",
                        appointment.getDoctor().getFullName(),
                        appointment.getAppointmentDate(),
                        appointment.getStartTime()))
                .data(data)
                .status(NotificationStatus.SENT)
                .sentAt(Instant.now())
                .build();

        notificationRepository.save(notification);
        log.info("Appointment confirmation notification sent to user {}", user.getId());
    }

    @Async
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void sendAppointmentCancellation(UUID appointmentId) {
        Appointment appointment = appointmentRepository.findByIdWithPatientUserAndDoctor(appointmentId).orElse(null);
        if (appointment == null) {
            log.warn("Cannot send cancellation notification: appointment {} not found", appointmentId);
            return;
        }

        User user = appointment.getPatient().getUser();

        Map<String, Object> data = new HashMap<>();
        data.put("appointmentId", appointment.getId().toString());

        Notification notification = Notification.builder()
                .user(user)
                .type(NotificationType.IN_APP)
                .title("Appointment Cancelled")
                .message(String.format("Your appointment with Dr. %s on %s has been cancelled.",
                        appointment.getDoctor().getFullName(),
                        appointment.getAppointmentDate()))
                .data(data)
                .status(NotificationStatus.SENT)
                .sentAt(Instant.now())
                .build();

        notificationRepository.save(notification);
        log.info("Appointment cancellation notification sent to user {}", user.getId());
    }

    // New method: accepts already-resolved data (call from QueueService in same transaction)
@Async
@Transactional(propagation = Propagation.REQUIRES_NEW) // or NOT_SUPPORTED if you don't need DB in async
public void sendQueueCallNotification(UUID queueId, int queueNumber, UUID userId, String doctorFullName) {
    User user = userRepository.findById(userId).orElse(null);
    if (user == null) return;

    Map<String, Object> data = new HashMap<>();
    data.put("queueId", queueId.toString());
    data.put("queueNumber", queueNumber);

    Notification notification = Notification.builder()
            .user(user)
            .type(NotificationType.PUSH)
            .title("Your Turn!")
            .message(String.format("Queue #%d - Please proceed to Dr. %s's consultation room.",
                    queueNumber, doctorFullName))
            .data(data)
            .status(NotificationStatus.SENT)
            .sentAt(Instant.now())
            .build();

    notificationRepository.save(notification);
    log.info("Queue call notification sent to user {}", user.getId());

    // If WhatsApp needs more than queueId/queueNumber, pass those as extra params and load in async if needed
    whatsAppService.sendQueueCallNotification(queueId, queueNumber, userId, doctorFullName);
}

    @Async
    @Transactional
    public void sendQueueCheckInNotification(HospitalQueue queue) {
        User user = queue.getPatient().getUser();
        
        Map<String, Object> data = new HashMap<>();
        data.put("queueId", queue.getId().toString());
        data.put("queueNumber", queue.getQueueNumber());
        data.put("doctorName", queue.getDoctor().getFullName());
        data.put("departmentName", queue.getDepartment().getName());

        String message = queue.getIsWalkIn() != null && queue.getIsWalkIn()
                ? String.format("Walk-in check-in successful! Queue #%d assigned. Doctor: %s. Estimated wait: %d minutes.",
                        queue.getQueueNumber(),
                        queue.getDoctor().getFullName(),
                        queue.getEstimatedWaitMinutes() != null ? queue.getEstimatedWaitMinutes() : 0)
                : String.format("Check-in successful! Queue #%d assigned. Doctor: %s.",
                        queue.getQueueNumber(),
                        queue.getDoctor().getFullName());

        Notification notification = Notification.builder()
                .user(user)
                .type(NotificationType.IN_APP)
                .title("Checked In")
                .message(message)
                .data(data)
                .status(NotificationStatus.SENT)
                .sentAt(Instant.now())
                .build();

        notificationRepository.save(notification);
        log.info("Queue check-in notification sent to user {}", user.getId());
    }

    @Async
    @Transactional
    public void sendWelcomeNotification(Patient patient) {
        User user = patient.getUser();
        
        Map<String, Object> data = new HashMap<>();
        data.put("patientId", patient.getId().toString());
        data.put("mrn", patient.getMedicalRecordNumber());

        Notification notification = Notification.builder()
                .user(user)
                .type(NotificationType.IN_APP)
                .title("Welcome to Hospital")
                .message(String.format("Welcome, %s! Your Medical Record Number (MRN) is %s. " +
                                "You can use your phone number to login via OTP for future visits.",
                        patient.getFirstName(),
                        patient.getMedicalRecordNumber()))
                .data(data)
                .status(NotificationStatus.SENT)
                .sentAt(Instant.now())
                .build();

        notificationRepository.save(notification);
        log.info("Welcome notification sent to new patient {}", patient.getId());
    }

    @Async
    @Transactional
    public void sendLabOrderNotification(LabOrder labOrder) {
        // This would notify lab technicians about new orders
        // For simplicity, we'll just log it
        log.info("Lab order {} created - notifying lab technicians", labOrder.getOrderNumber());
    }

    @Async
    @Transactional
    public void sendLabResultsReadyNotification(UUID labOrderId) {
        LabOrder labOrder = labOrderRepository.findByIdWithPatientUserDoctorUserAndItems(labOrderId).orElse(null);
        if (labOrder == null) {
            log.warn("Lab order {} not found for results-ready notification", labOrderId);
            return;
        }
        // Notify patient
        User patientUser = labOrder.getPatient().getUser();

        Map<String, Object> patientData = new HashMap<>();
        patientData.put("labOrderId", labOrder.getId().toString());
        patientData.put("orderNumber", labOrder.getOrderNumber());

        Notification patientNotification = Notification.builder()
                .user(patientUser)
                .type(NotificationType.PUSH)
                .title("Lab Results Ready")
                .message(String.format("Your lab results for order %s are now available.",
                        labOrder.getOrderNumber()))
                .data(patientData)
                .status(NotificationStatus.SENT)
                .sentAt(Instant.now())
                .build();

        notificationRepository.save(patientNotification);

        // Notify doctor
        User doctorUser = labOrder.getDoctor().getUser();

        Map<String, Object> doctorData = new HashMap<>();
        doctorData.put("labOrderId", labOrder.getId().toString());
        doctorData.put("patientId", labOrder.getPatient().getId().toString());
        doctorData.put("patientName", labOrder.getPatient().getFullName());

        Notification doctorNotification = Notification.builder()
                .user(doctorUser)
                .type(NotificationType.IN_APP)
                .title("Lab Results Available")
                .message(String.format("Lab results for patient %s (Order: %s) are now available.",
                        labOrder.getPatient().getFullName(),
                        labOrder.getOrderNumber()))
                .data(doctorData)
                .status(NotificationStatus.SENT)
                .sentAt(Instant.now())
                .build();

        notificationRepository.save(doctorNotification);
        log.info("Lab results notifications sent for order {}", labOrder.getOrderNumber());

        // Send WhatsApp notification to patient
        whatsAppService.sendLabResultsReadyNotification(labOrderId);
    }

    @Async
    @Transactional
    public void sendConsultationCompletionNotification(Appointment appointment, ExitSummary exitSummary) {
        UUID appointmentId = appointment.getId();
        UUID exitSummaryId = exitSummary != null ? exitSummary.getId() : null;
        // Reload in async transaction to avoid LazyInitializationException
        Appointment a = appointmentRepository.findByIdWithPatientUserAndDoctor(appointmentId).orElse(null);
        if (a == null) {
            log.warn("Cannot send consultation completion notification: appointment {} not found", appointmentId);
            return;
        }
        ExitSummary es = exitSummaryId != null ? exitSummaryRepository.findById(exitSummaryId).orElse(null) : null;
        User user = a.getPatient().getUser();

        Map<String, Object> data = new HashMap<>();
        data.put("appointmentId", a.getId().toString());
        data.put("doctorName", a.getDoctor().getFullName());
        if (es != null) {
            data.put("exitSummaryId", es.getId().toString());
            data.put("diagnosis", es.getDiagnosis());
        }

        Notification notification = Notification.builder()
                .user(user)
                .type(NotificationType.IN_APP)
                .title("Consultation Complete")
                .message(String.format("Your consultation with Dr. %s is complete. Exit summary is now available.",
                        a.getDoctor().getFullName()))
                .data(data)
                .status(NotificationStatus.SENT)
                .sentAt(Instant.now())
                .build();

        notificationRepository.save(notification);
        log.info("Consultation completion notification sent to user {}", user.getId());

        whatsAppService.sendConsultationCompletionSummary(appointmentId, exitSummaryId);
    }

    @Async
    @Transactional
    public void sendTreatmentStageCompletionNotification(TreatmentPlan treatmentPlan, TreatmentPlanMilestone milestone) {
        User user = treatmentPlan.getPatient().getUser();
        
        Map<String, Object> data = new HashMap<>();
        data.put("treatmentPlanId", treatmentPlan.getId().toString());
        data.put("milestoneId", milestone.getId().toString());
        data.put("milestoneName", milestone.getMilestoneName());
        data.put("planName", treatmentPlan.getPlanName());

        Notification notification = Notification.builder()
                .user(user)
                .type(NotificationType.IN_APP)
                .title("Treatment Stage Completed")
                .message(String.format("Great progress! Stage '%s' of your treatment plan '%s' has been completed.",
                        milestone.getMilestoneName(),
                        treatmentPlan.getPlanName()))
                .data(data)
                .status(NotificationStatus.SENT)
                .sentAt(Instant.now())
                .build();

        notificationRepository.save(notification);
        log.info("Treatment stage completion notification sent to user {}", user.getId());
        
        // Send WhatsApp notification
        whatsAppService.sendTreatmentStageCompletionNotification(treatmentPlan, milestone);
    }

    @Async
    @Transactional
    public void sendCaseFileLinkNotification(Patient patient, String caseFileUrl) {
        UUID patientId = patient.getId();
        // Reload in async transaction to avoid LazyInitializationException
        Patient p = patientRepository.findByIdWithUser(patientId).orElse(null);
        if (p == null) {
            log.warn("Cannot send case file link notification: patient {} not found", patientId);
            return;
        }
        User user = p.getUser();

        Map<String, Object> data = new HashMap<>();
        data.put("patientId", p.getId().toString());
        data.put("caseFileUrl", caseFileUrl);

        Notification notification = Notification.builder()
                .user(user)
                .type(NotificationType.IN_APP)
                .title("Your Digital Case File")
                .message("Your complete digital case file is now available. Click to view or share.")
                .data(data)
                .status(NotificationStatus.SENT)
                .sentAt(Instant.now())
                .build();

        notificationRepository.save(notification);
        log.info("Case file link notification sent to user {}", user.getId());

        whatsAppService.sendCaseFileLink(patientId, caseFileUrl);
    }

    @Transactional(readOnly = true)
    public PageResponse<NotificationDTO> getUserNotifications(UUID userId, Pageable pageable) {
        Page<Notification> page = notificationRepository.findByUserId(userId, pageable);
        return buildPageResponse(page);
    }

    @Transactional(readOnly = true)
    public List<NotificationDTO> getUnreadNotifications(UUID userId) {
        return notificationRepository.findUnreadByUserId(userId).stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public long getUnreadCount(UUID userId) {
        return notificationRepository.countUnreadByUserId(userId);
    }

    @Transactional
    public void markAsRead(UUID notificationId) {
        notificationRepository.markAsRead(notificationId, Instant.now());
        log.debug("Notification {} marked as read", notificationId);
    }

    @Transactional
    public void markAllAsRead(UUID userId) {
        int updated = notificationRepository.markAllAsReadForUser(userId, Instant.now());
        log.info("Marked {} notifications as read for user {}", updated, userId);
    }

    private NotificationDTO mapToDTO(Notification notification) {
        return NotificationDTO.builder()
                .id(notification.getId())
                .type(notification.getType())
                .title(notification.getTitle())
                .message(notification.getMessage())
                .data(notification.getData())
                .status(notification.getStatus())
                .isRead(notification.getIsRead())
                .readAt(notification.getReadAt())
                .createdAt(notification.getCreatedAt())
                .build();
    }

    private PageResponse<NotificationDTO> buildPageResponse(Page<Notification> page) {
        return PageResponse.<NotificationDTO>builder()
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
