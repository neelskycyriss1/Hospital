package com.hospital.api.dto.setup;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChiefComplaintInputDTO {

    @NotBlank
    private String name;

    private String description;

    private String category;

    /** 0-based index into the departments list in this step; null = no department */
    private Integer departmentIndex;

    private Integer displayOrder;
}
