package com.hospital.api.dto.setup;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SetupStep1Request {

    @NotBlank(message = "Hospital type is required")
    private String hospitalType;

    @NotBlank(message = "Hospital name is required")
    private String hospitalName;

    @NotNull
    @Positive
    private Integer totalBranches;
}
