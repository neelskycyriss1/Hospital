package com.hospital.api.dto.casefile;

import com.hospital.api.dto.appointment.AppointmentDTO;
import com.hospital.api.dto.discharge.DischargeSummaryDTO;
import com.hospital.api.dto.exit.ExitSummaryDTO;
import com.hospital.api.dto.lab.LabOrderDTO;
import com.hospital.api.dto.payment.PaymentDTO;
import com.hospital.api.dto.prescription.PrescriptionDTO;
import com.hospital.api.dto.treatment.TreatmentPlanDTO;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.util.List;

/**
 * Comprehensive digital case file containing all patient medical records.
 * Used for shareable patient reports and case file viewer.
 */
@Data
@Builder
public class CaseFileDTO {
    
    // Patient Information
    private String patientId;
    private String patientName;
    private String medicalRecordNumber;
    private LocalDate dateOfBirth;
    private String gender;
    private String bloodGroup;
    private String phone;
    private String email;
    private String address;
    private String allergies;
    private String chronicConditions;
    
    // Emergency Contact
    private String emergencyContactName;
    private String emergencyContactPhone;
    
    // Generated Info
    private String generatedAt;
    private String validUntil;
    private String hospitalName;
    
    // Medical Records
    private List<AppointmentDTO> appointments;
    private List<ExitSummaryDTO> exitSummaries;
    private List<PrescriptionDTO> prescriptions;
    private List<LabOrderDTO> labOrders;
    private List<TreatmentPlanDTO> treatmentPlans;
    private List<DischargeSummaryDTO> dischargeSummaries;
    private List<PaymentDTO> payments;
    
    // Summary Statistics
    private int totalAppointments;
    private int totalPrescriptions;
    private int totalLabOrders;
    private int totalTreatmentPlans;
}
