package com.hospital.api.dto.admin;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateChiefComplaintRequest {

    @NotBlank(message = "Complaint name is required")
    @Size(max = 200, message = "Name must be less than 200 characters")
    private String name;

    private String description;

    @Size(max = 100)
    private String category;

    private UUID departmentId;

    private Integer displayOrder;
}
