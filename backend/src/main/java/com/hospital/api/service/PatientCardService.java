package com.hospital.api.service;

import com.hospital.api.entity.PatientCardData;
import com.hospital.api.repository.PatientCardDataRepository;
import com.hospital.api.repository.PatientRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PatientCardService {

    private final PatientCardDataRepository patientCardDataRepository;
    private final PatientRepository patientRepository;

    public Optional<String> getCardContent(UUID patientId) {
        return patientCardDataRepository.findByPatientId(patientId)
                .map(PatientCardData::getContent);
    }

    @Transactional
    public void saveCardContent(UUID patientId, String content) {
        patientRepository.findById(patientId)
                .orElseThrow(() -> new com.hospital.api.exception.ResourceNotFoundException("Patient", "id", patientId));

        PatientCardData card = patientCardDataRepository.findByPatientId(patientId)
                .orElseGet(() -> {
                    PatientCardData newCard = new PatientCardData();
                    newCard.setPatient(patientRepository.getReferenceById(patientId));
                    return newCard;
                });
        card.setContent(content);
        patientCardDataRepository.save(card);
    }
}
