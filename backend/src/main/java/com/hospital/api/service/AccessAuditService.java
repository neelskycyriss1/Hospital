package com.hospital.api.service;

import com.hospital.api.dto.audit.AccessAuditDTO;
import com.hospital.api.entity.AccessAuditLog;
import com.hospital.api.entity.Patient;
import com.hospital.api.entity.User;
import com.hospital.api.repository.AccessAuditRepository;
import com.hospital.api.repository.PatientRepository;
import com.hospital.api.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AccessAuditService {

    private final AccessAuditRepository accessAuditRepository;
    private final UserRepository userRepository;
    private final PatientRepository patientRepository;

    @Transactional
    public void logAccess(UUID userId, UUID patientId, String action, String resourceType,
                          UUID resourceId, String ipAddress, String userAgent, String details) {
        AccessAuditLog auditLog = AccessAuditLog.builder()
                .action(action)
                .resourceType(resourceType)
                .resourceId(resourceId)
                .ipAddress(ipAddress)
                .userAgent(userAgent)
                .details(details)
                .build();

        if (userId != null) {
            userRepository.findById(userId).ifPresent(auditLog::setUser);
        }
        patientRepository.findById(patientId).ifPresent(auditLog::setPatient);

        accessAuditRepository.save(auditLog);
        log.debug("Access audit logged: {} {} for patient {}", action, resourceType, patientId);
    }

    @Transactional(readOnly = true)
    public List<AccessAuditDTO> getPatientAccessLog(UUID patientId) {
        return accessAuditRepository.findByPatientIdOrderByCreatedAtDesc(patientId)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<AccessAuditDTO> getUserAccessLog(UUID userId) {
        return accessAuditRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<AccessAuditDTO> getAccessLogByDateRange(Instant start, Instant end) {
        return accessAuditRepository.findByCreatedAtBetween(start, end)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    private AccessAuditDTO toDTO(AccessAuditLog log) {
        User user = log.getUser();
        Patient patient = log.getPatient();

        return AccessAuditDTO.builder()
                .id(log.getId())
                .userId(user != null ? user.getId() : null)
                .userName(user != null ? user.getEmail() : null)
                .patientId(patient != null ? patient.getId() : null)
                .patientName(patient != null ? patient.getFullName() : null)
                .action(log.getAction())
                .resourceType(log.getResourceType())
                .resourceId(log.getResourceId())
                .ipAddress(log.getIpAddress())
                .details(log.getDetails())
                .createdAt(log.getCreatedAt())
                .build();
    }
}
