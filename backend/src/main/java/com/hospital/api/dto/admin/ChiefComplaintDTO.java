package com.hospital.api.dto.admin;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChiefComplaintDTO {

    private UUID id;
    private String name;
    private String description;
    private String category;
    private UUID departmentId;
    private String departmentName;
    private Boolean isActive;
    private Integer displayOrder;
}
