package com.hospital.api.controller;

import com.hospital.api.dto.common.ApiResponse;
import com.hospital.api.dto.doctor.DoctorDTO;
import com.hospital.api.dto.patient.PatientDTO;
import com.hospital.api.dto.walkin.WalkInRegistrationRequest;
import com.hospital.api.dto.walkin.WalkInRequest;
import com.hospital.api.dto.walkin.WalkInResponse;
import com.hospital.api.entity.Doctor;
import com.hospital.api.entity.Patient;
import com.hospital.api.service.WalkInService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Controller for walk-in patient operations.
 * Endpoints are public as walk-in patients may not be logged in.
 */
@RestController
@RequestMapping("/walk-in")
@RequiredArgsConstructor
@Tag(name = "Walk-In", description = "Walk-in patient registration and check-in APIs")
public class WalkInController {

    private final WalkInService walkInService;

    @PostMapping("/check-in")
    @Operation(summary = "Check-in existing patient as walk-in",
            description = "Check-in a registered patient who has walked in without an appointment")
    public ResponseEntity<ApiResponse<WalkInResponse>> checkInExistingPatient(
            @Valid @RequestBody WalkInRequest request) {
        WalkInResponse response = walkInService.checkInExistingPatient(request);
        return ResponseEntity.ok(ApiResponse.success("Walk-in check-in successful", response));
    }

    @PostMapping("/register")
    @Operation(summary = "Register new patient and check-in as walk-in",
            description = "Register a new patient and immediately check them in as a walk-in")
    public ResponseEntity<ApiResponse<WalkInResponse>> registerAndCheckIn(
            @Valid @RequestBody WalkInRegistrationRequest request) {
        WalkInResponse response = walkInService.registerAndCheckIn(request);
        return ResponseEntity.ok(ApiResponse.success("Walk-in registration and check-in successful", response));
    }

    @GetMapping("/lookup")
    @Operation(summary = "Lookup patients by phone number",
            description = "Find patients by their phone number for quick walk-in check-in. Returns a list since multiple family members may share a phone.")
    public ResponseEntity<ApiResponse<List<PatientDTO>>> lookupPatientsByPhone(
            @RequestParam String phone) {
        List<Patient> patients = walkInService.findPatientsByPhone(phone);
        
        if (patients.isEmpty()) {
            return ResponseEntity.ok(ApiResponse.success("No patients found with this phone number", List.of()));
        }
        
        List<PatientDTO> dtos = patients.stream()
                .map(patient -> PatientDTO.builder()
                        .id(patient.getId())
                        .firstName(patient.getFirstName())
                        .lastName(patient.getLastName())
                        .email(patient.getUser().getEmail())
                        .phone(patient.getUser().getPhone())
                        .dateOfBirth(patient.getDateOfBirth())
                        .gender(patient.getGender())
                        .bloodGroup(patient.getBloodGroup())
                        .medicalRecordNumber(patient.getMedicalRecordNumber())
                        .build())
                .toList();
        
        return ResponseEntity.ok(ApiResponse.success(
                patients.size() == 1 ? "Patient found" : patients.size() + " patients found with this phone number", 
                dtos));
    }

    @GetMapping("/doctors/{departmentId}")
    @Operation(summary = "Get available doctors for walk-in",
            description = "Get list of available doctors in a department for walk-in patient to choose from")
    public ResponseEntity<ApiResponse<List<DoctorDTO>>> getAvailableDoctors(
            @PathVariable UUID departmentId) {
        List<Doctor> doctors = walkInService.getAvailableDoctorsForWalkIn(departmentId);
        
        List<DoctorDTO> dtos = doctors.stream()
                .map(doctor -> DoctorDTO.builder()
                        .id(doctor.getId())
                        .firstName(doctor.getFirstName())
                        .lastName(doctor.getLastName())
                        .specialization(doctor.getSpecialization())
                        .qualification(doctor.getQualification())
                        .departmentId(doctor.getDepartment().getId())
                        .departmentName(doctor.getDepartment().getName())
                        .consultationFee(doctor.getConsultationFee())
                        .avgConsultationTimeMinutes(doctor.getAvgConsultationTimeMinutes())
                        .isAvailable(doctor.getIsAvailable())
                        .isChief(doctor.getIsChief())
                        .build())
                .toList();
        
        return ResponseEntity.ok(ApiResponse.success("Available doctors retrieved", dtos));
    }
}
