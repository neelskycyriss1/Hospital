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
public class DepartmentInputDTO {

    @NotBlank
    private String name;

    private String description;

    private Integer floorNumber;
}
