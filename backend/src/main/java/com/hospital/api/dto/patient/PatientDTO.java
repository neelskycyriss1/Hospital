package com.hospital.api.dto.patient;

import com.hospital.api.enums.Gender;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import com.hospital.api.dto.treatment.ActiveTreatmentStageSummaryDTO;

import java.time.LocalDate;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PatientDTO {

    private UUID id;
    private UUID userId;
    private String email;
    private String phone;
    private String firstName;
    private String lastName;
    private LocalDate dateOfBirth;
    private Gender gender;
    private String bloodGroup;
    private String address;
    private String city;
    private String state;
    private String postalCode;
    private String emergencyContactName;
    private String emergencyContactPhone;
    private String medicalRecordNumber;
    private String allergies;
    private String chronicConditions;
    private ActiveTreatmentStageSummaryDTO activeTreatmentStageSummary;
}
