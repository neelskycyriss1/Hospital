package com.hospital.api.dto.doctor;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DoctorDTO {

    private UUID id;
    private UUID userId;
    private String email;
    private String phone;
    private String firstName;
    private String lastName;
    private UUID departmentId;
    private String departmentName;
    private String specialization;
    private String qualification;
    private String licenseNumber;
    private Integer yearsOfExperience;
    private BigDecimal consultationFee;
    private String bio;
    private String profileImageUrl;
    private Boolean isAvailable;
    private Integer maxPatientsPerDay;
    private Integer avgConsultationTimeMinutes;
    private Boolean isChief;
}
