package com.hospital.api.dto.admin;

import jakarta.validation.constraints.*;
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
public class CreateDoctorRequest {

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @NotBlank(message = "Phone number is required")
    @Pattern(regexp = "^[6-9]\\d{9}$", message = "Invalid 10-digit phone number")
    private String phone;

    @NotBlank(message = "First name is required")
    @Size(max = 100)
    private String firstName;

    @NotBlank(message = "Last name is required")
    @Size(max = 100)
    private String lastName;

    @NotNull(message = "Department is required")
    private UUID departmentId;

    @NotBlank(message = "Specialization is required")
    @Size(max = 200)
    private String specialization;

    @Size(max = 500)
    private String qualification;

    @NotBlank(message = "License number is required")
    @Size(max = 100)
    private String licenseNumber;

    private Integer yearsOfExperience;

    private BigDecimal consultationFee;

    private String bio;

    private Integer maxPatientsPerDay;

    private Integer avgConsultationTimeMinutes;

    @Builder.Default
    private Boolean isChief = false;
}
