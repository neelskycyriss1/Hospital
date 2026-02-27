package com.hospital.api.service;

import com.hospital.api.entity.*;

import java.util.Map;
import java.util.UUID;
/**
 * Service interface for sending WhatsApp messages via Twilio.
 * Handles patient notifications for various hospital events.
 */
public interface WhatsAppService {

    /**
     * Send a plain text message to a phone number via WhatsApp.
     * 
     * @param toPhone The recipient's phone number (without country code)
     * @param message The message content
     * @return true if message was sent successfully, false otherwise
     */
    boolean sendMessage(String toPhone, String message);

    /**
     * Send a message using a Twilio WhatsApp template.
     * 
     * @param toPhone The recipient's phone number
     * @param templateSid The Twilio template SID
     * @param variables Variables to populate in the template
     * @return true if message was sent successfully, false otherwise
     */
    boolean sendTemplateMessage(String toPhone, String templateSid, Map<String, String> variables);

    /**
     * Send appointment confirmation via WhatsApp.
     */
    void sendAppointmentConfirmation(Appointment appointment);

    /**
     * Send consultation completion summary via WhatsApp.
     */
    void sendConsultationCompletionSummary(Appointment appointment, ExitSummary exitSummary);

    /**
     * Send consultation completion summary via WhatsApp (ID-based for async; loads entities in own transaction).
     */
    void sendConsultationCompletionSummary(UUID appointmentId, UUID exitSummaryId);

    /**
     * Send lab results ready notification via WhatsApp.
     */
    void sendLabResultsReadyNotification(UUID labOrderId);

    /**
     * Send treatment plan stage completion notification via WhatsApp.
     */
    void sendTreatmentStageCompletionNotification(TreatmentPlan treatmentPlan, TreatmentPlanMilestone milestone);

    /**
     * Send queue call notification via WhatsApp (patient's turn is next).
     */


/**
 * Send queue call notification via WhatsApp (patient's turn is next).
 * Use this overload when calling from async; pass resolved data to avoid entity access in another thread.
 */



/**
 * Send queue call notification via WhatsApp (patient's turn is next).
 * Use this overload when calling from async; pass resolved data to avoid entity access in another thread.
 */
    void sendQueueCallNotification(UUID queueId, int queueNumber, UUID userId, String doctorFullName);
    /**
     * Send digital case file link via WhatsApp.
     *
     * @param patient The patient
     * @param caseFileUrl The URL to the digital case file
     */
    void sendCaseFileLink(Patient patient, String caseFileUrl);

    /**
     * Send digital case file link via WhatsApp (ID-based for async; loads patient in own transaction).
     */
    void sendCaseFileLink(UUID patientId, String caseFileUrl);
}
