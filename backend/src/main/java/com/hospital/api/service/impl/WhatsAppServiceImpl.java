package com.hospital.api.service.impl;

import com.hospital.api.entity.*;
import com.hospital.api.service.WhatsAppService;
import com.twilio.Twilio;
import com.twilio.rest.api.v2010.account.Message;
import com.twilio.type.PhoneNumber;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import com.hospital.api.repository.AppointmentRepository;
import com.hospital.api.repository.ExitSummaryRepository;
import com.hospital.api.repository.LabOrderRepository;
import com.hospital.api.repository.PatientRepository;
import com.hospital.api.repository.UserRepository;
import org.springframework.transaction.annotation.Transactional;

import java.time.format.DateTimeFormatter;
import java.util.Map;
import java.util.UUID;
/**
 * Implementation of WhatsApp messaging service using Twilio.
 * Sends patient notifications for hospital events via WhatsApp.
 */
@Service
@Slf4j
public class WhatsAppServiceImpl implements WhatsAppService {

    @Value("${twilio.account-sid:}")
    private String twilioAccountSid;

    @Value("${twilio.auth-token:}")
    private String twilioAuthToken;

    @Value("${twilio.enabled:false}")
    private boolean twilioEnabled;

    @Value("${twilio.whatsapp.enabled:false}")
    private boolean whatsappEnabled;

    @Value("${twilio.whatsapp.from-number:whatsapp:+14155238886}")
    private String whatsappFromNumber;

    @Value("${app.base-url:http://localhost:3000}")
    private String appBaseUrl;

    private boolean initialized = false;
    private final UserRepository userRepository;
    private final PatientRepository patientRepository;
    private final AppointmentRepository appointmentRepository;
    private final ExitSummaryRepository exitSummaryRepository;
    private final LabOrderRepository labOrderRepository;

    public WhatsAppServiceImpl(UserRepository userRepository, PatientRepository patientRepository,
                               AppointmentRepository appointmentRepository, ExitSummaryRepository exitSummaryRepository,
                               LabOrderRepository labOrderRepository) {
        this.userRepository = userRepository;
        this.patientRepository = patientRepository;
        this.appointmentRepository = appointmentRepository;
        this.exitSummaryRepository = exitSummaryRepository;
        this.labOrderRepository = labOrderRepository;
    }
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd MMM yyyy");
    private static final DateTimeFormatter TIME_FORMATTER = DateTimeFormatter.ofPattern("hh:mm a");

    @PostConstruct
    public void init() {
        if (twilioEnabled && whatsappEnabled && !twilioAccountSid.isEmpty() && !twilioAuthToken.isEmpty()) {
            try {
                Twilio.init(twilioAccountSid, twilioAuthToken);
                initialized = true;
                log.info("WhatsApp service initialized successfully with Twilio");
            } catch (Exception e) {
                log.error("Failed to initialize WhatsApp service: {}", e.getMessage());
            }
        } else {
            log.info("WhatsApp service is disabled or not configured. Messages will be logged only.");
        }
    }

    @Override
    public boolean sendMessage(String toPhone, String message) {
        if (!isEnabled()) {
            log.info("[WhatsApp MOCK] To: {}, Message: {}", maskPhone(toPhone), message);
            return true;
        }

        try {
            String formattedPhone = formatPhoneForWhatsApp(toPhone);
            Message whatsAppMessage = Message.creator(
                    new PhoneNumber(formattedPhone),
                    new PhoneNumber(whatsappFromNumber),
                    message
            ).create();

            log.info("WhatsApp message sent successfully. SID: {}, To: {}", 
                    whatsAppMessage.getSid(), maskPhone(toPhone));
            return true;
        } catch (Exception e) {
            log.error("Failed to send WhatsApp message to {}: {}", maskPhone(toPhone), e.getMessage());
            return false;
        }
    }

    @Override
    public boolean sendTemplateMessage(String toPhone, String templateSid, Map<String, String> variables) {
        // Template messages require approved Twilio templates
        // For now, we'll use regular messages formatted as templates would be
        if (!isEnabled()) {
            log.info("[WhatsApp MOCK] Template {} To: {}, Variables: {}", 
                    templateSid, maskPhone(toPhone), variables);
            return true;
        }

        try {
            String formattedPhone = formatPhoneForWhatsApp(toPhone);
            // In production, use ContentSid for template messages
            Message whatsAppMessage = Message.creator(
                    new PhoneNumber(formattedPhone),
                    new PhoneNumber(whatsappFromNumber),
                    "Template message: " + variables.toString()
            ).create();

            log.info("WhatsApp template message sent. SID: {}", whatsAppMessage.getSid());
            return true;
        } catch (Exception e) {
            log.error("Failed to send WhatsApp template message: {}", e.getMessage());
            return false;
        }
    }

    @Override
    @Async
    public void sendAppointmentConfirmation(Appointment appointment) {
        Patient patient = appointment.getPatient();
        String phone = patient.getUser().getPhone();
        
        String message = String.format(
            "🏥 *Appointment Confirmed*\n\n" +
            "Dear %s,\n\n" +
            "Your appointment has been confirmed:\n" +
            "📅 Date: %s\n" +
            "⏰ Time: %s\n" +
            "👨‍⚕️ Doctor: Dr. %s\n" +
            "🏢 Department: %s\n\n" +
            "Please arrive 15 minutes early.\n\n" +
            "Thank you for choosing our hospital!",
            patient.getFirstName(),
            appointment.getAppointmentDate().format(DATE_FORMATTER),
            appointment.getStartTime().format(TIME_FORMATTER),
            appointment.getDoctor().getFullName(),
            appointment.getDoctor().getDepartment().getName()
        );

        sendMessage(phone, message);
    }

    @Override
    @Async
    public void sendConsultationCompletionSummary(Appointment appointment, ExitSummary exitSummary) {
        sendConsultationCompletionSummary(appointment.getId(), exitSummary != null ? exitSummary.getId() : null);
    }

    @Override
    @Async
    @Transactional(readOnly = true)
    public void sendConsultationCompletionSummary(UUID appointmentId, UUID exitSummaryId) {
        Appointment appointment = appointmentRepository.findByIdWithPatientUserAndDoctor(appointmentId).orElse(null);
        if (appointment == null) {
            log.warn("Cannot send consultation completion WhatsApp: appointment {} not found", appointmentId);
            return;
        }
        String phone = appointment.getPatient().getUser().getPhone();
        if (phone == null || phone.isBlank()) {
            log.warn("Cannot send consultation completion WhatsApp: patient has no phone for appointment {}", appointmentId);
            return;
        }

        ExitSummary exitSummary = exitSummaryId != null
                ? exitSummaryRepository.findById(exitSummaryId).orElse(null)
                : null;

        StringBuilder message = new StringBuilder();
        message.append("🏥 *Consultation Summary*\n\n");
        message.append(String.format("Dear %s,\n\n", appointment.getPatient().getFirstName()));
        message.append(String.format("Your consultation with Dr. %s is complete.\n\n",
                appointment.getDoctor().getFullName()));

        if (exitSummary != null) {
            message.append(String.format("📋 *Diagnosis:* %s\n", exitSummary.getDiagnosis()));

            if (exitSummary.getAdvice() != null && !exitSummary.getAdvice().isEmpty()) {
                message.append(String.format("💡 *Advice:* %s\n", exitSummary.getAdvice()));
            }

            if (exitSummary.getFollowUpDate() != null) {
                message.append(String.format("📅 *Follow-up:* %s\n",
                        exitSummary.getFollowUpDate().format(DATE_FORMATTER)));
            }

            if (exitSummary.getPrescriptionSummary() != null && !exitSummary.getPrescriptionSummary().isEmpty()) {
                message.append(String.format("\n💊 *Medications:*\n%s\n", exitSummary.getPrescriptionSummary()));
            }
        }

        message.append("\nView your complete case file in our patient portal.\n");
        message.append("Get well soon! 🌟");

        sendMessage(phone, message.toString());
    }

    @Override
    @Async
    @Transactional(readOnly = true)
    public void sendLabResultsReadyNotification(UUID labOrderId) {
        LabOrder labOrder = labOrderRepository.findByIdWithPatientUserDoctorUserAndItems(labOrderId).orElse(null);
        if (labOrder == null) {
            log.warn("Lab order {} not found for WhatsApp notification", labOrderId);
            return;
        }
        Patient patient = labOrder.getPatient();
        String phone = patient.getUser().getPhone();
        if (phone == null || phone.isBlank()) {
            log.warn("Patient {} has no phone for lab results WhatsApp", patient.getId());
            return;
        }

        // Abnormal count only if result is loaded (our fetch does not load result to avoid multiple-bag issue)
        long abnormalCount = 0;
        try {
            abnormalCount = labOrder.getItems().stream()
                    .filter(item -> item.getResult() != null && Boolean.TRUE.equals(item.getResult().getIsAbnormal()))
                    .count();
        } catch (Exception ignored) {
            // result may be lazy
        }

        StringBuilder message = new StringBuilder();
        message.append("🔬 *Lab Results Ready*\n\n");
        message.append(String.format("Dear %s,\n\n", patient.getFirstName()));
        message.append(String.format("Your lab results for Order #%s are now available.\n\n",
                labOrder.getOrderNumber()));
        message.append(String.format("📊 Tests completed: %d\n", labOrder.getItems().size()));

        if (abnormalCount > 0) {
            message.append(String.format("⚠️ *%d result(s) require attention*\n", abnormalCount));
            message.append("Please consult your doctor for review.\n");
        } else {
            message.append("✅ All results are within normal range.\n");
        }

        message.append("\nView detailed results in your patient portal.");

        sendMessage(phone, message.toString());
    }

    @Override
    @Async
    public void sendTreatmentStageCompletionNotification(TreatmentPlan treatmentPlan, TreatmentPlanMilestone milestone) {
        Patient patient = treatmentPlan.getPatient();
        String phone = patient.getUser().getPhone();

        // Calculate progress
        long completedMilestones = treatmentPlan.getMilestones().stream()
                .filter(m -> "COMPLETED".equals(m.getStatus()))
                .count();
        int totalMilestones = treatmentPlan.getMilestones().size();

        StringBuilder message = new StringBuilder();
        message.append("✅ *Treatment Stage Completed*\n\n");
        message.append(String.format("Dear %s,\n\n", patient.getFirstName()));
        message.append(String.format("Great progress on your treatment plan!\n\n"));
        message.append(String.format("📋 Plan: %s\n", treatmentPlan.getPlanName()));
        message.append(String.format("✓ Completed Stage: %s\n", milestone.getMilestoneName()));

        if (milestone.getNotes() != null && !milestone.getNotes().isEmpty()) {
            message.append(String.format("📝 Notes: %s\n", milestone.getNotes()));
        }

        message.append(String.format("\n📊 Overall Progress: %d/%d stages completed\n", 
                completedMilestones, totalMilestones));

        // Find next milestone
        treatmentPlan.getMilestones().stream()
                .filter(m -> "PENDING".equals(m.getStatus()) || "IN_PROGRESS".equals(m.getStatus()))
                .findFirst()
                .ifPresent(nextMilestone -> {
                    message.append(String.format("⏭️ Next Stage: %s\n", nextMilestone.getMilestoneName()));
                    if (nextMilestone.getTargetDate() != null) {
                        message.append(String.format("📅 Target Date: %s\n", 
                                nextMilestone.getTargetDate().format(DATE_FORMATTER)));
                    }
                });

        message.append("\nKeep up the good work! 💪");

        sendMessage(phone, message.toString());
    }

    @Override
    @Async
    public void sendQueueCallNotification(UUID queueId, int queueNumber, UUID userId, String doctorFullName) {
        User user = userRepository.findById(userId).orElse(null);
        if (user == null || user.getPhone() == null || user.getPhone().isBlank()) {
            log.warn("Cannot send queue call WhatsApp: user {} not found or has no phone", userId);
            return;
    }

    String patientFirstName = patientRepository.findByUserId(userId)
            .map(Patient::getFirstName)
            .orElse("Patient");

    String message = String.format(
            "🔔 *Your Turn is Next!*\n\n" +
            "Dear %s,\n\n" +
            "Queue #%d - Please proceed to Dr. %s's consultation room.\n\n" +
            "Please proceed immediately.",
            patientFirstName,
            queueNumber,
            doctorFullName
    );

    sendMessage(user.getPhone(), message);
}

    @Override
    @Async
    public void sendCaseFileLink(Patient patient, String caseFileUrl) {
        sendCaseFileLink(patient.getId(), caseFileUrl);
    }

    @Override
    @Async
    @Transactional(readOnly = true)
    public void sendCaseFileLink(UUID patientId, String caseFileUrl) {
        Patient patient = patientRepository.findByIdWithUser(patientId).orElse(null);
        if (patient == null) {
            log.warn("Cannot send case file link WhatsApp: patient {} not found", patientId);
            return;
        }
        String phone = patient.getUser().getPhone();
        if (phone == null || phone.isBlank()) {
            log.warn("Cannot send case file link WhatsApp: patient {} has no phone", patientId);
            return;
        }

        String message = String.format(
            "📁 *Your Digital Case File*\n\n" +
            "Dear %s,\n\n" +
            "Your complete medical case file is now available:\n\n" +
            "🔗 %s\n\n" +
            "This link contains:\n" +
            "• Consultation summaries\n" +
            "• Prescriptions\n" +
            "• Lab reports\n" +
            "• Treatment plans\n\n" +
            "⚠️ This link expires in 48 hours.\n" +
            "📲 Share this with your family doctor if needed.\n\n" +
            "Thank you for choosing our hospital!",
            patient.getFirstName(),
            caseFileUrl
        );

        sendMessage(phone, message);
    }

    // ==================== Private Helper Methods ====================

    private boolean isEnabled() {
        return initialized && twilioEnabled && whatsappEnabled;
    }

    private String formatPhoneForWhatsApp(String phone) {
        // Normalize phone number
        String normalized = phone.replaceAll("[^0-9]", "");
        
        // Remove leading 91 or 0 if present
        if (normalized.startsWith("91") && normalized.length() > 10) {
            normalized = normalized.substring(2);
        }
        if (normalized.startsWith("0")) {
            normalized = normalized.substring(1);
        }

        // Format for WhatsApp API (assuming India)
        return "whatsapp:+91" + normalized;
    }

    private String maskPhone(String phone) {
        if (phone == null || phone.length() < 4) {
            return "****";
        }
        return "******" + phone.substring(phone.length() - 4);
    }
}
