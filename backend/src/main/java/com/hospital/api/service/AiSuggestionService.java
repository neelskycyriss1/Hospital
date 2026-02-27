package com.hospital.api.service;

import com.hospital.api.entity.LabOrder;
import com.hospital.api.entity.Patient;
import com.hospital.api.exception.ResourceNotFoundException;
import com.hospital.api.repository.LabOrderRepository;
import com.hospital.api.repository.PatientRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class AiSuggestionService {

    private final PatientRepository patientRepository;
    private final LabOrderRepository labOrderRepository;

    @Transactional(readOnly = true)
    public List<String> getSuggestions(UUID patientId) {
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "id", patientId));

        List<String> suggestions = new ArrayList<>();

        if (patient.getAllergies() != null && !patient.getAllergies().isBlank()) {
            suggestions.add("ALLERGY ALERT: Patient has known allergies — " + patient.getAllergies() + ". Verify before prescribing.");
        }

        if (patient.getChronicConditions() != null && !patient.getChronicConditions().isBlank()) {
            suggestions.add("Chronic condition: " + patient.getChronicConditions() + ". Consider regular monitoring and medication review.");
        }

        List<LabOrder> recentLabs = labOrderRepository.findByPatientId(patientId, Pageable.ofSize(5)).getContent();
        long pendingLabs = recentLabs.stream()
                .filter(lo -> lo.getStatus().name().equals("ORDERED") || lo.getStatus().name().equals("IN_PROGRESS"))
                .count();
        if (pendingLabs > 0) {
            suggestions.add("Patient has " + pendingLabs + " pending lab order(s). Review results before treatment changes.");
        }

        long completedLabs = recentLabs.stream()
                .filter(lo -> lo.getStatus().name().equals("REPORT_READY"))
                .count();
        if (completedLabs > 0) {
            suggestions.add(completedLabs + " lab report(s) ready for review.");
        }

        if (patient.getDateOfBirth() != null) {
            int age = java.time.Period.between(patient.getDateOfBirth(), java.time.LocalDate.now()).getYears();
            if (age >= 65) {
                suggestions.add("Elderly patient (age " + age + "). Consider geriatric dosage adjustments and fall risk assessment.");
            }
            if (age < 12) {
                suggestions.add("Pediatric patient (age " + age + "). Use pediatric dosing guidelines.");
            }
        }

        if (suggestions.isEmpty()) {
            suggestions.add("No specific alerts for this patient.");
        }

        return suggestions;
    }
}
