package com.hospital.api.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.hospital.api.dto.admin.CreateChiefComplaintRequest;
import com.hospital.api.dto.admin.CreateDepartmentRequest;
import com.hospital.api.dto.setup.*;
import com.hospital.api.entity.HospitalSettings;
import com.hospital.api.repository.DepartmentRepository;
import com.hospital.api.repository.HospitalSettingsRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class SetupService {

    private final HospitalSettingsRepository settingsRepository;
    private final DepartmentRepository departmentRepository;
    private final AdminService adminService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    private static final String SETUP_COMPLETED = "setup_completed";
    private static final String HOSPITAL_TYPE = "hospital_type";
    private static final String HOSPITAL_NAME = "hospital_name";
    private static final String TOTAL_BRANCHES = "total_branches";
    private static final String BRANCHES_JSON = "branches_json";
    private static final String REVISIT_WAIVER_DAYS = "revisit_waiver_days";
    private static final String REGISTRATION_FIELDS_JSON = "registration_fields_json";
    private static final String NEW_REGISTRATION_FEE = "new_registration_fee";
    private static final String REVISIT_FEE = "revisit_fee";
    private static final String EMERGENCY_FEE = "emergency_consultation_fee";
    private static final String PRIORITY_FEE = "priority_fee";

    @Transactional(readOnly = true)
    public SetupStatusDTO getSetupStatus() {
        boolean setupCompleted = isSetupCompleted();
        Integer currentStep = setupCompleted ? null : computeCurrentStep();
        return SetupStatusDTO.builder()
                .setupCompleted(setupCompleted)
                .currentStep(currentStep)
                .build();
    }

    private boolean isSetupCompleted() {
        return settingsRepository.findBySettingKey(SETUP_COMPLETED)
                .map(s -> Boolean.parseBoolean(s.getSettingValue()))
                .orElse(false);
    }

    private Integer computeCurrentStep() {
        if (getSettingValue(HOSPITAL_NAME).isEmpty()) return 1;
        if (getSettingValue(BRANCHES_JSON).isEmpty()) return 2;
        if (getSettingValue(REVISIT_WAIVER_DAYS).isEmpty()) return 3;
        if (getSettingValue(NEW_REGISTRATION_FEE).isEmpty()) return 4;
        if (departmentRepository.count() == 0) return 5;
        return 5;
    }

    private String getSettingValue(String key) {
        return settingsRepository.findBySettingKey(key)
                .map(HospitalSettings::getSettingValue)
                .orElse("");
    }

    private void saveOrUpdateSetting(String key, String value, String type, String category) {
        Optional<HospitalSettings> existing = settingsRepository.findBySettingKey(key);
        HospitalSettings setting;
        if (existing.isPresent()) {
            setting = existing.get();
            setting.setSettingValue(value);
        } else {
            setting = HospitalSettings.builder()
                    .settingKey(key)
                    .settingValue(value)
                    .settingType(type != null ? type : "STRING")
                    .category(category != null ? category : "GENERAL")
                    .isActive(true)
                    .build();
        }
        settingsRepository.save(setting);
    }

    @Transactional
    public void submitStep1(SetupStep1Request request) {
        saveOrUpdateSetting(HOSPITAL_TYPE, request.getHospitalType(), "STRING", "GENERAL");
        saveOrUpdateSetting(HOSPITAL_NAME, request.getHospitalName(), "STRING", "GENERAL");
        saveOrUpdateSetting(TOTAL_BRANCHES, String.valueOf(request.getTotalBranches()), "NUMBER", "GENERAL");
        log.info("Setup Step 1 completed: {} - {}", request.getHospitalType(), request.getHospitalName());
    }

    @Transactional
    public void submitStep2(SetupStep2Request request) throws JsonProcessingException {
        String json = objectMapper.writeValueAsString(request.getBranches());
        saveOrUpdateSetting(BRANCHES_JSON, json, "JSON", "GENERAL");
        log.info("Setup Step 2 completed: {} branches", request.getBranches().size());
    }

    @Transactional
    public void submitStep3(SetupStep3Request request) throws JsonProcessingException {
        saveOrUpdateSetting(REVISIT_WAIVER_DAYS, String.valueOf(request.getRevisitWaiverDays()), "NUMBER", "PRICING");
        if (request.getRegistrationFields() != null) {
            String json = objectMapper.writeValueAsString(request.getRegistrationFields());
            saveOrUpdateSetting(REGISTRATION_FIELDS_JSON, json, "JSON", "GENERAL");
        }
        log.info("Setup Step 3 completed: revisit waiver {} days", request.getRevisitWaiverDays());
    }

    @Transactional
    public void submitStep4(SetupStep4Request request) {
        saveOrUpdateSetting(NEW_REGISTRATION_FEE, request.getNewRegistrationFee().toString(), "NUMBER", "PRICING");
        saveOrUpdateSetting(REVISIT_FEE, request.getRevisitFee().toString(), "NUMBER", "PRICING");
        saveOrUpdateSetting(EMERGENCY_FEE, request.getEmergencyFee().toString(), "NUMBER", "PRICING");
        saveOrUpdateSetting(PRIORITY_FEE, request.getPriorityFee().toString(), "NUMBER", "PRICING");
        log.info("Setup Step 4 completed: fees configured");
    }

    @Transactional
    public void submitStep5(SetupStep5Request request) {
        List<UUID> departmentIds = new ArrayList<>();
        for (DepartmentInputDTO d : request.getDepartments()) {
            CreateDepartmentRequest req = CreateDepartmentRequest.builder()
                    .name(d.getName())
                    .description(d.getDescription())
                    .floorNumber(d.getFloorNumber())
                    .build();
            departmentIds.add(adminService.createDepartment(req).getId());
        }
        for (ChiefComplaintInputDTO cc : request.getChiefComplaints()) {
            UUID deptId = null;
            if (cc.getDepartmentIndex() != null && cc.getDepartmentIndex() >= 0 && cc.getDepartmentIndex() < departmentIds.size()) {
                deptId = departmentIds.get(cc.getDepartmentIndex());
            }
            CreateChiefComplaintRequest req = CreateChiefComplaintRequest.builder()
                    .name(cc.getName())
                    .description(cc.getDescription())
                    .category(cc.getCategory())
                    .departmentId(deptId)
                    .displayOrder(cc.getDisplayOrder() != null ? cc.getDisplayOrder() : 0)
                    .build();
            adminService.createChiefComplaint(req);
        }
        log.info("Setup Step 5 completed: {} departments, {} chief complaints",
                request.getDepartments().size(), request.getChiefComplaints().size());
    }

    @Transactional
    public void completeSetup() {
        saveOrUpdateSetting(SETUP_COMPLETED, "true", "BOOLEAN", "GENERAL");
        log.info("Setup wizard completed");
    }

    public List<BranchInfoDTO> getBranchesFromStep2() {
        String json = getSettingValue(BRANCHES_JSON);
        if (json == null || json.isEmpty()) return List.of();
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (JsonProcessingException e) {
            log.warn("Failed to parse branches_json", e);
            return List.of();
        }
    }
}
