package com.hospital.api.service;

import com.hospital.api.entity.HospitalSettings;
import com.hospital.api.repository.HospitalSettingsRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class SessionConfigService {

    private final HospitalSettingsRepository hospitalSettingsRepository;

    private static final String SESSION_TIMEOUT_KEY = "session_timeout_minutes";
    private static final int DEFAULT_TIMEOUT_MINUTES = 30;

    @Transactional(readOnly = true)
    public int getSessionTimeoutMinutes() {
        return hospitalSettingsRepository.findBySettingKey(SESSION_TIMEOUT_KEY)
                .map(HospitalSettings::getValueAsInteger)
                .orElse(DEFAULT_TIMEOUT_MINUTES);
    }

    @Transactional
    public void updateSessionTimeout(int minutes) {
        HospitalSettings setting = hospitalSettingsRepository.findBySettingKey(SESSION_TIMEOUT_KEY)
                .orElseGet(() -> {
                    HospitalSettings newSetting = HospitalSettings.builder()
                            .settingKey(SESSION_TIMEOUT_KEY)
                            .settingValue(String.valueOf(minutes))
                            .description("Session timeout in minutes")
                            .build();
                    return newSetting;
                });
        setting.setSettingValue(String.valueOf(minutes));
        hospitalSettingsRepository.save(setting);
        log.info("Session timeout updated to {} minutes", minutes);
    }
}
