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
public class HospitalSettingsDTO {
    private UUID id;
    private String settingKey;
    private String settingValue;
    private String settingType;
    private String category;
    private String description;
    private Boolean isActive;
}
