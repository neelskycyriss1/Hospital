package com.hospital.api.service;

import com.hospital.api.dto.lcd.LcdDisplayDTO;
import com.hospital.api.dto.lcd.QueueEntryDTO;
import com.hospital.api.entity.Department;
import com.hospital.api.entity.HospitalQueue;
import com.hospital.api.enums.QueueStatus;
import com.hospital.api.repository.DepartmentRepository;
import com.hospital.api.repository.DoctorRepository;
import com.hospital.api.repository.HospitalQueueRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LcdDisplayService {

    private final HospitalQueueRepository hospitalQueueRepository;
    private final DepartmentRepository departmentRepository;
    private final DoctorRepository doctorRepository;

    private static final List<QueueStatus> ACTIVE_STATUSES = List.of(
            QueueStatus.WAITING, QueueStatus.CALLED, QueueStatus.IN_CONSULTATION
    );

    @Transactional(readOnly = true)
    public LcdDisplayDTO getDepartmentDisplay(UUID departmentId) {
        Department department = departmentRepository.findById(departmentId)
                .orElseThrow(() -> new RuntimeException("Department not found"));

        List<HospitalQueue> entries = hospitalQueueRepository
                .findByDepartmentIdAndQueueDateAndStatusInOrderByQueueNumberAsc(
                        departmentId, LocalDate.now(), ACTIVE_STATUSES);

        return buildDisplayDTO(department.getName(), null, entries);
    }

    @Transactional(readOnly = true)
    public LcdDisplayDTO getDoctorDisplay(UUID doctorId) {
        var doctor = doctorRepository.findByIdWithDepartment(doctorId)
                .orElseThrow(() -> new RuntimeException("Doctor not found"));

        List<HospitalQueue> entries = hospitalQueueRepository
                .findByDoctorIdAndQueueDateAndStatusInOrderByQueueNumberAsc(
                        doctorId, LocalDate.now(), ACTIVE_STATUSES);

        return buildDisplayDTO(
                doctor.getDepartment().getName(),
                "Dr. " + doctor.getFullName(),
                entries
        );
    }

    @Transactional(readOnly = true)
    public List<LcdDisplayDTO> getAllDepartmentDisplays() {
        List<Department> departments = departmentRepository.findAllActive();
        List<LcdDisplayDTO> displays = new ArrayList<>();

        for (Department dept : departments) {
            List<HospitalQueue> entries = hospitalQueueRepository
                    .findByDepartmentIdAndQueueDateAndStatusInOrderByQueueNumberAsc(
                            dept.getId(), LocalDate.now(), ACTIVE_STATUSES);
            if (!entries.isEmpty()) {
                displays.add(buildDisplayDTO(dept.getName(), null, entries));
            }
        }

        return displays;
    }

    private LcdDisplayDTO buildDisplayDTO(String departmentName, String doctorName, List<HospitalQueue> entries) {
        QueueEntryDTO currentlyServing = entries.stream()
                .filter(e -> e.getStatus() == QueueStatus.IN_CONSULTATION || e.getStatus() == QueueStatus.CALLED)
                .findFirst()
                .map(this::toQueueEntryDTO)
                .orElse(null);

        List<QueueEntryDTO> waitingQueue = entries.stream()
                .filter(e -> e.getStatus() == QueueStatus.WAITING)
                .map(this::toQueueEntryDTO)
                .collect(Collectors.toList());

        if (doctorName == null && !entries.isEmpty()) {
            HospitalQueue first = entries.get(0);
            if (first.getDoctor() != null) {
                doctorName = "Dr. " + first.getDoctor().getFullName();
            }
        }

        return LcdDisplayDTO.builder()
                .departmentName(departmentName)
                .doctorName(doctorName)
                .waitingQueue(waitingQueue)
                .currentlyServing(currentlyServing)
                .totalWaiting(waitingQueue.size())
                .build();
    }

    private QueueEntryDTO toQueueEntryDTO(HospitalQueue queue) {
        return QueueEntryDTO.builder()
                .queueId(queue.getId())
                .queueNumber(queue.getQueueNumber())
                .patientName(maskPatientName(queue.getPatient()))
                .status(queue.getStatus().name())
                .estimatedWaitMinutes(queue.getEstimatedWaitMinutes())
                .build();
    }

    private String maskPatientName(com.hospital.api.entity.Patient patient) {
        if (patient == null) return "Unknown";
        String firstName = patient.getFirstName();
        String lastName = patient.getLastName();
        if (lastName != null && !lastName.isEmpty()) {
            return firstName + " " + lastName.charAt(0) + ".";
        }
        return firstName;
    }
}
