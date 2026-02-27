package com.hospital.api.service;

import com.hospital.api.dto.admin.HospitalSettingsDTO;
import com.hospital.api.dto.admin.UpdateSettingRequest;
import com.hospital.api.entity.HospitalSettings;
import com.hospital.api.exception.ResourceNotFoundException;
import com.hospital.api.repository.HospitalSettingsRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class HospitalSettingsService {

    private final HospitalSettingsRepository settingsRepository;

    @Transactional(readOnly = true)
    public List<HospitalSettingsDTO> getAllSettings() {
        return settingsRepository.findAllActive().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<HospitalSettingsDTO> getSettingsByCategory(String category) {
        return settingsRepository.findByCategory(category).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public HospitalSettingsDTO getSetting(String key) {
        return settingsRepository.findBySettingKey(key)
                .map(this::toDTO)
                .orElseThrow(() -> new ResourceNotFoundException("Setting not found: " + key));
    }

    @Transactional(readOnly = true)
    public String getSettingValue(String key, String defaultValue) {
        return settingsRepository.findBySettingKey(key)
                .map(HospitalSettings::getSettingValue)
                .orElse(defaultValue);
    }

    @Transactional(readOnly = true)
    public Map<String, String> getSettingsAsMap() {
        return settingsRepository.findAllActive().stream()
                .collect(Collectors.toMap(
                        HospitalSettings::getSettingKey,
                        HospitalSettings::getSettingValue
                ));
    }

    @Transactional
    public HospitalSettingsDTO updateSetting(UpdateSettingRequest request) {
        HospitalSettings setting = settingsRepository.findBySettingKey(request.getSettingKey())
                .orElseThrow(() -> new ResourceNotFoundException("Setting not found: " + request.getSettingKey()));

        setting.setSettingValue(request.getSettingValue());
        setting = settingsRepository.save(setting);
        
        log.info("Updated setting: {} = {}", setting.getSettingKey(), setting.getSettingValue());
        return toDTO(setting);
    }

    @Transactional
    public List<HospitalSettingsDTO> updateSettings(List<UpdateSettingRequest> requests) {
        return requests.stream()
                .map(this::updateSetting)
                .collect(Collectors.toList());
    }

    @Transactional
    public HospitalSettingsDTO createSetting(HospitalSettingsDTO dto) {
        if (settingsRepository.existsBySettingKey(dto.getSettingKey())) {
            throw new IllegalArgumentException("Setting already exists: " + dto.getSettingKey());
        }

        HospitalSettings setting = HospitalSettings.builder()
                .settingKey(dto.getSettingKey())
                .settingValue(dto.getSettingValue())
                .settingType(dto.getSettingType() != null ? dto.getSettingType() : "STRING")
                .category(dto.getCategory() != null ? dto.getCategory() : "GENERAL")
                .description(dto.getDescription())
                .isActive(true)
                .build();

        setting = settingsRepository.save(setting);
        log.info("Created setting: {} = {}", setting.getSettingKey(), setting.getSettingValue());
        return toDTO(setting);
    }

    @Transactional
    public void deleteSetting(UUID id) {
        HospitalSettings setting = settingsRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Setting not found"));
        
        setting.setIsActive(false);
        settingsRepository.save(setting);
        log.info("Deleted setting: {}", setting.getSettingKey());
    }

    private HospitalSettingsDTO toDTO(HospitalSettings setting) {
        return HospitalSettingsDTO.builder()
                .id(setting.getId())
                .settingKey(setting.getSettingKey())
                .settingValue(setting.getSettingValue())
                .settingType(setting.getSettingType())
                .category(setting.getCategory())
                .description(setting.getDescription())
                .isActive(setting.getIsActive())
                .build();
    }
}
