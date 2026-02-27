package com.hospital.api.service;

import com.hospital.api.dto.config.FeatureConfigDTO;
import com.hospital.api.repository.HospitalSettingsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class FeatureConfigService {

    private final HospitalSettingsRepository settingsRepository;

    private static final String LAB_ENABLED = "lab_enabled";
    private static final String PHARMACY_ENABLED = "pharmacy_enabled";
    private static final String SCRATCHPAD_ENABLED = "scratchpad_enabled";
    private static final String LCD_DISPLAY_ENABLED = "lcd_display_enabled";
    private static final String INFRASTRUCTURE_AUTOMATION_ENABLED = "infrastructure_automation_enabled";
    private static final String PROFILE_SECTION_DENTAL_CHARTING = "profile_section_dental_charting";
    private static final String PROFILE_SECTION_VITAL_SIGNS = "profile_section_vital_signs";
    private static final String PROFILE_SECTION_GYNIC_HISTORY = "profile_section_gynic_history";

    @Transactional(readOnly = true)
    public FeatureConfigDTO getActiveFeatures() {
        Map<String, Boolean> map = new HashMap<>();
        map.put(LAB_ENABLED, getBoolean(LAB_ENABLED, true));
        map.put(PHARMACY_ENABLED, getBoolean(PHARMACY_ENABLED, true));
        map.put(SCRATCHPAD_ENABLED, getBoolean(SCRATCHPAD_ENABLED, true));
        map.put(LCD_DISPLAY_ENABLED, getBoolean(LCD_DISPLAY_ENABLED, true));
        map.put(INFRASTRUCTURE_AUTOMATION_ENABLED, getBoolean(INFRASTRUCTURE_AUTOMATION_ENABLED, false));
        map.put(PROFILE_SECTION_DENTAL_CHARTING, getBoolean(PROFILE_SECTION_DENTAL_CHARTING, true));
        map.put(PROFILE_SECTION_VITAL_SIGNS, getBoolean(PROFILE_SECTION_VITAL_SIGNS, true));
        map.put(PROFILE_SECTION_GYNIC_HISTORY, getBoolean(PROFILE_SECTION_GYNIC_HISTORY, false));

        return FeatureConfigDTO.builder()
                .labEnabled(map.get(LAB_ENABLED))
                .pharmacyEnabled(map.get(PHARMACY_ENABLED))
                .scratchpadEnabled(map.get(SCRATCHPAD_ENABLED))
                .lcdDisplayEnabled(map.get(LCD_DISPLAY_ENABLED))
                .infrastructureAutomationEnabled(map.get(INFRASTRUCTURE_AUTOMATION_ENABLED))
                .profileSectionDentalCharting(map.get(PROFILE_SECTION_DENTAL_CHARTING))
                .profileSectionVitalSigns(map.get(PROFILE_SECTION_VITAL_SIGNS))
                .profileSectionGynicHistory(map.get(PROFILE_SECTION_GYNIC_HISTORY))
                .extra(map)
                .build();
    }

    private boolean getBoolean(String key, boolean defaultValue) {
        return settingsRepository.findBySettingKey(key)
                .map(s -> Boolean.parseBoolean(s.getSettingValue()))
                .orElse(defaultValue);
    }
}
