package com.hospital.api.service;

import com.hospital.api.dto.common.PageResponse;
import com.hospital.api.dto.doctor.DoctorDTO;
import com.hospital.api.dto.timeslot.TimeSlotDTO;
import com.hospital.api.entity.Doctor;
import com.hospital.api.entity.DoctorAvailability;
import com.hospital.api.entity.TimeSlot;
import com.hospital.api.enums.DayOfWeek;
import com.hospital.api.exception.ResourceNotFoundException;
import com.hospital.api.repository.DoctorAvailabilityRepository;
import com.hospital.api.repository.DoctorRepository;
import com.hospital.api.repository.TimeSlotRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class DoctorService {

    private final DoctorRepository doctorRepository;
    private final DoctorAvailabilityRepository availabilityRepository;
    private final TimeSlotRepository timeSlotRepository;

    @Transactional(readOnly = true)
    public DoctorDTO getDoctorById(UUID id) {
        Doctor doctor = doctorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "id", id));
        return mapToDTO(doctor);
    }

    @Transactional(readOnly = true)
    public DoctorDTO getDoctorByUserId(UUID userId) {
        Doctor doctor = doctorRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "userId", userId));
        return mapToDTO(doctor);
    }

    @Transactional(readOnly = true)
    public PageResponse<DoctorDTO> getAllDoctors(Pageable pageable) {
        Page<Doctor> page = doctorRepository.findAllActive(pageable);
        return buildPageResponse(page);
    }

    @Transactional(readOnly = true)
    public List<DoctorDTO> getAvailableDoctors() {
        return doctorRepository.findAllAvailable().stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<DoctorDTO> getDoctorsByDepartment(UUID departmentId) {
        return doctorRepository.findByDepartmentId(departmentId).stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<DoctorDTO> getDoctorsBySpecialization(String specialization) {
        return doctorRepository.findBySpecialization(specialization).stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<DoctorDTO> searchDoctors(String search, Pageable pageable) {
        Page<Doctor> page = doctorRepository.searchDoctors(search, pageable);
        return buildPageResponse(page);
    }

    @Transactional(readOnly = true)
public List<TimeSlotDTO> getAvailableSlots(UUID doctorId, LocalDate date) {
    Doctor doctor = doctorRepository.findById(doctorId)
            .orElseThrow(() -> new ResourceNotFoundException("Doctor", "id", doctorId));

    List<TimeSlot> slots = timeSlotRepository.findAvailableByDoctorIdAndDate(doctorId, date);

    if (slots.isEmpty()) {
        slots = generateSlotsForDate(doctor, date);
    }

    // For today, only show slots that haven't passed (e.g. from now + 30 min)
    if (date.equals(LocalDate.now())) {
        LocalTime cutoff = LocalTime.now().plusMinutes(30);
        slots = slots.stream()
                .filter(s -> !s.getStartTime().isBefore(cutoff))
                .toList();
    }

    return slots.stream()
            .map(this::mapSlotToDTO)
            .toList();
}

    @Transactional
    public List<TimeSlot> generateSlotsForDate(Doctor doctor, LocalDate date) {
        DayOfWeek dayOfWeek = DayOfWeek.valueOf(date.getDayOfWeek().name());
        List<DoctorAvailability> availabilities = availabilityRepository
                .findActiveByDoctorIdAndDay(doctor.getId(), dayOfWeek);

        List<TimeSlot> slots = new ArrayList<>();

        for (DoctorAvailability availability : availabilities) {
            LocalTime currentTime = availability.getStartTime();
            while (currentTime.plusMinutes(availability.getSlotDurationMinutes()).isBefore(availability.getEndTime())
                    || currentTime.plusMinutes(availability.getSlotDurationMinutes()).equals(availability.getEndTime())) {

                TimeSlot slot = TimeSlot.builder()
                        .doctor(doctor)
                        .slotDate(date)
                        .startTime(currentTime)
                        .endTime(currentTime.plusMinutes(availability.getSlotDurationMinutes()))
                        .isAvailable(true)
                        .isBlocked(false)
                        .build();

                slots.add(slot);
                currentTime = currentTime.plusMinutes(availability.getSlotDurationMinutes());
            }
        }

        if (!slots.isEmpty()) {
            slots = timeSlotRepository.saveAll(slots);
            log.info("Generated {} time slots for doctor {} on {}", slots.size(), doctor.getId(), date);
        }

        return slots;
    }

    private DoctorDTO mapToDTO(Doctor doctor) {
        DoctorDTO.DoctorDTOBuilder builder = DoctorDTO.builder()
                .id(doctor.getId())
                .firstName(doctor.getFirstName())
                .lastName(doctor.getLastName())
                .specialization(doctor.getSpecialization())
                .qualification(doctor.getQualification())
                .licenseNumber(doctor.getLicenseNumber())
                .yearsOfExperience(doctor.getYearsOfExperience())
                .consultationFee(doctor.getConsultationFee())
                .bio(doctor.getBio())
                .profileImageUrl(doctor.getProfileImageUrl())
                .isAvailable(doctor.getIsAvailable())
                .maxPatientsPerDay(doctor.getMaxPatientsPerDay())
                .avgConsultationTimeMinutes(doctor.getAvgConsultationTimeMinutes())
                .isChief(doctor.getIsChief());

        // Null-safe access for User
        if (doctor.getUser() != null) {
            builder.userId(doctor.getUser().getId())
                   .email(doctor.getUser().getEmail())
                   .phone(doctor.getUser().getPhone());
        }

        // Null-safe access for Department
        if (doctor.getDepartment() != null) {
            builder.departmentId(doctor.getDepartment().getId())
                   .departmentName(doctor.getDepartment().getName());
        }

        return builder.build();
    }

    private TimeSlotDTO mapSlotToDTO(TimeSlot slot) {
        return TimeSlotDTO.builder()
                .id(slot.getId())
                .doctorId(slot.getDoctor().getId())
                .slotDate(slot.getSlotDate())
                .startTime(slot.getStartTime())
                .endTime(slot.getEndTime())
                .isAvailable(slot.getIsAvailable())
                .isBlocked(slot.getIsBlocked())
                .build();
    }

    private PageResponse<DoctorDTO> buildPageResponse(Page<Doctor> page) {
        return PageResponse.<DoctorDTO>builder()
                .content(page.getContent().stream().map(this::mapToDTO).toList())
                .page(page.getNumber())
                .size(page.getSize())
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .first(page.isFirst())
                .last(page.isLast())
                .build();
    }
}
