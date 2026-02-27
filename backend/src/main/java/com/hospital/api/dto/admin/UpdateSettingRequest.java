package com.hospital.api.dto.admin;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateSettingRequest {
    @NotBlank(message = "Setting key is required")
    private String settingKey;
    
    @NotBlank(message = "Setting value is required")
    private String settingValue;
}
