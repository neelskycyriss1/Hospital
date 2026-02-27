package com.hospital.api.dto.patient;

import com.hospital.api.dto.appointment.AppointmentDTO;
import com.hospital.api.dto.discharge.DischargeSummaryDTO;
import com.hospital.api.dto.lab.LabOrderDTO;
import com.hospital.api.dto.prescription.PrescriptionDTO;
import com.hospital.api.dto.treatment.TreatmentPlanDTO;
import lombok.*;
import com.hospital.api.dto.treatment.ActiveTreatmentStageSummaryDTO;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PatientFullProfileDTO {
    // Basic Information
    private UUID id;
    private UUID userId;
    private String email;
    private String phone;
    private String firstName;
    private String lastName;
    private String fullName;
    private LocalDate dateOfBirth;
    private Integer age;
    private String gender;
    private String bloodGroup;
    private String medicalRecordNumber;
    private ActiveTreatmentStageSummaryDTO activeTreatmentStageSummary;
    // Address
    private String address;
    private String city;
    private String state;
    private String postalCode;

    // Emergency Contact
    private String emergencyContactName;
    private String emergencyContactPhone;

    // Medical History
    private String allergies;
    private String chronicConditions;

    // Statistics
    private Integer totalAppointments;
    private Integer totalPrescriptions;
    private Integer totalLabOrders;
    private Integer totalNotes;
    private Integer totalAttachments;
    private Integer totalTreatmentPlans;
    private LocalDate lastVisitDate;

    // Related Records
    private List<AppointmentDTO> recentAppointments;
    private List<PrescriptionDTO> recentPrescriptions;
    private List<LabOrderDTO> recentLabOrders;
    private List<PatientNoteDTO> recentNotes;
    private List<PatientAttachmentDTO> recentAttachments;
    private List<TreatmentPlanDTO> activeTreatmentPlans;
    private List<DischargeSummaryDTO> dischargeSummaries;

    // Assigned Doctors
    private List<AssignedDoctorDTO> assignedDoctors;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AssignedDoctorDTO {
        private UUID doctorId;
        private String doctorName;
        private String specialization;
        private UUID departmentId;
        private String departmentName;
        private String assignmentType;
        private LocalDate assignedDate;
        private LocalDate lastVisitDate;
    }
}
