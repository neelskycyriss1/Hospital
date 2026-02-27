package com.hospital.api.service;

import com.hospital.api.dto.family.CreateFamilyLinkRequest;
import com.hospital.api.dto.family.FamilyLinkDTO;
import com.hospital.api.entity.FamilyLink;
import com.hospital.api.entity.Patient;
import com.hospital.api.exception.BadRequestException;
import com.hospital.api.exception.ResourceNotFoundException;
import com.hospital.api.repository.FamilyLinkRepository;
import com.hospital.api.repository.PatientRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class FamilyService {

    private final FamilyLinkRepository familyLinkRepository;
    private final PatientRepository patientRepository;

    @Transactional
    public FamilyLinkDTO linkFamily(UUID primaryPatientId, CreateFamilyLinkRequest request) {
        if (primaryPatientId.equals(request.getLinkedPatientId())) {
            throw new BadRequestException("Cannot link a patient to themselves");
        }

        Patient primary = patientRepository.findById(primaryPatientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "id", primaryPatientId));
        Patient linked = patientRepository.findById(request.getLinkedPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "id", request.getLinkedPatientId()));

        if (familyLinkRepository.existsByPrimaryPatientIdAndLinkedPatientId(primaryPatientId, request.getLinkedPatientId())) {
            throw new BadRequestException("Family link already exists");
        }

        FamilyLink link = FamilyLink.builder()
                .primaryPatient(primary)
                .linkedPatient(linked)
                .relationship(request.getRelationship())
                .build();
        link = familyLinkRepository.save(link);
        log.info("Family link created: {} -> {} ({})", primaryPatientId, request.getLinkedPatientId(), request.getRelationship());
        return toDTO(link, primary.getFullName(), linked.getFullName());
    }

    @Transactional(readOnly = true)
    public List<FamilyLinkDTO> getFamilyMembers(UUID patientId) {
        List<FamilyLinkDTO> members = new ArrayList<>();

        familyLinkRepository.findByPrimaryPatientId(patientId).forEach(fl ->
                members.add(toDTO(fl, fl.getPrimaryPatient().getFullName(), fl.getLinkedPatient().getFullName())));

        familyLinkRepository.findByLinkedPatientId(patientId).forEach(fl ->
                members.add(toDTO(fl, fl.getPrimaryPatient().getFullName(), fl.getLinkedPatient().getFullName())));

        return members;
    }

    @Transactional
    public void unlinkFamily(UUID linkId) {
        FamilyLink link = familyLinkRepository.findById(linkId)
                .orElseThrow(() -> new ResourceNotFoundException("FamilyLink", "id", linkId));
        link.setIsActive(false);
        familyLinkRepository.save(link);
        log.info("Family link deactivated: {}", linkId);
    }

    private FamilyLinkDTO toDTO(FamilyLink fl, String primaryName, String linkedName) {
        return FamilyLinkDTO.builder()
                .id(fl.getId())
                .primaryPatientId(fl.getPrimaryPatient().getId())
                .primaryPatientName(primaryName)
                .linkedPatientId(fl.getLinkedPatient().getId())
                .linkedPatientName(linkedName)
                .relationship(fl.getRelationship())
                .isActive(fl.getIsActive())
                .build();
    }
}
