package com.hospital.api.dto.walkin;

import com.hospital.api.enums.Gender;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.UUID;

/**
 * DTO for walk-in registration of new patients.
 * Combines patient registration with immediate check-in.
 * Used at reception/kiosk for walk-in patients who need to register first.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WalkInRegistrationRequest {

    // Patient registration fields
    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @NotBlank(message = "Phone number is required")
    @Pattern(regexp = "^[+]?[0-9]{10,15}$", message = "Invalid phone number")
    private String phone;

    @NotBlank(message = "First name is required")
    @Size(max = 100)
    private String firstName;

    @NotBlank(message = "Last name is required")
    @Size(max = 100)
    private String lastName;

    @NotNull(message = "Date of birth is required")
    @Past(message = "Date of birth must be in the past")
    private LocalDate dateOfBirth;

    @NotNull(message = "Gender is required")
    private Gender gender;

    private String bloodGroup;
    private String address;
    private String city;
    private String state;
    private String postalCode;
    private String emergencyContactName;
    private String emergencyContactPhone;

    // Walk-in check-in fields
    @NotNull(message = "Department ID is required")
    private UUID departmentId;

    @NotNull(message = "Chief complaint ID is required")
    private UUID chiefComplaintId;

    private String reasonForVisit;
    
    // Optional: specific doctor preference
    private UUID preferredDoctorId;
    
    // Priority level (0 = normal, higher = more urgent)
    @Builder.Default
    private Integer priority = 0;

    private String registrationCategory;
}
