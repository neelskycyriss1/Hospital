package com.hospital.api.dto.admin;

import com.hospital.api.enums.UserRole;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StaffDTO {

    private UUID id;
    private UUID userId;
    private String email;
    private String phone;
    private String firstName;
    private String lastName;
    private UserRole role;
    private String employeeId;
    private String qualification;
    private String specialization;
    private UUID departmentId;
    private String departmentName;
    private Boolean isAvailable;
}
