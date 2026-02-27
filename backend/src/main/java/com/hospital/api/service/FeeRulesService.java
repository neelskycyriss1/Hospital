package com.hospital.api.service;

import com.hospital.api.repository.AppointmentRepository;
import com.hospital.api.repository.HospitalSettingsRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class FeeRulesService {

    private final HospitalSettingsRepository settingsRepository;
    private final AppointmentRepository appointmentRepository;

    @Transactional(readOnly = true)
    public BigDecimal calculateRegistrationFee(UUID patientId, String registrationCategory) {
        if ("ZERO".equalsIgnoreCase(registrationCategory)) {
            return BigDecimal.ZERO;
        }
        if ("EMERGENCY".equalsIgnoreCase(registrationCategory)) {
            return getSettingAsBigDecimal("emergency_consultation_fee", new BigDecimal("1000.00"));
        }
        if ("PRIORITY".equalsIgnoreCase(registrationCategory)) {
            return getSettingAsBigDecimal("priority_fee", new BigDecimal("400.00"));
        }
        if ("PREMIUM".equalsIgnoreCase(registrationCategory)) {
            return getSettingAsBigDecimal("premium_fee", new BigDecimal("1500.00"));
        }
        boolean isRevisit = isRevisitWithinWaiver(patientId);
        if (isRevisit) {
            return BigDecimal.ZERO;
        }
        boolean hasHistory = appointmentRepository.existsByPatientId(patientId);
        if (hasHistory) {
            return getSettingAsBigDecimal("revisit_fee", new BigDecimal("300.00"));
        }
        return getSettingAsBigDecimal("new_registration_fee", new BigDecimal("500.00"));
    }

    @Transactional(readOnly = true)
    public boolean isRevisitWithinWaiver(UUID patientId) {
        int waiverDays = getSettingAsInt("revisit_waiver_days", 30);
        LocalDate cutoff = LocalDate.now().minusDays(waiverDays);
        Instant cutoffInstant = cutoff.atStartOfDay(ZoneId.systemDefault()).toInstant();
        return appointmentRepository.existsByPatientIdAndCreatedAtAfter(patientId, cutoffInstant);
    }

    private BigDecimal getSettingAsBigDecimal(String key, BigDecimal defaultValue) {
        return settingsRepository.findBySettingKey(key)
                .map(s -> {
                    try { return new BigDecimal(s.getSettingValue()); }
                    catch (NumberFormatException e) { return defaultValue; }
                })
                .orElse(defaultValue);
    }

    private int getSettingAsInt(String key, int defaultValue) {
        return settingsRepository.findBySettingKey(key)
                .map(s -> {
                    try { return Integer.parseInt(s.getSettingValue()); }
                    catch (NumberFormatException e) { return defaultValue; }
                })
                .orElse(defaultValue);
    }
}
