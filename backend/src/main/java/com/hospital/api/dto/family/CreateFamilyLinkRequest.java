package com.hospital.api.dto.family;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CreateFamilyLinkRequest {

    @NotNull
    private UUID linkedPatientId;

    @NotBlank
    private String relationship;
}
