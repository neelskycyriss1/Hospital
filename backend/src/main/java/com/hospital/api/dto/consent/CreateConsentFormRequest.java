package com.hospital.api.dto.consent;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateConsentFormRequest {

    @NotBlank
    private String name;

    private String description;

    @NotBlank
    private String content;

    @NotBlank
    private String formType;
}
