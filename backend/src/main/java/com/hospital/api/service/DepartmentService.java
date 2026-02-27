package com.hospital.api.service;

import com.hospital.api.dto.department.DepartmentDTO;
import com.hospital.api.entity.Department;
import com.hospital.api.exception.ResourceNotFoundException;
import com.hospital.api.repository.DepartmentRepository;
import com.hospital.api.repository.DoctorRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final DoctorRepository doctorRepository;

    @Transactional(readOnly = true)
    @Cacheable(value = "departments", key = "#id")
    public DepartmentDTO getDepartmentById(UUID id) {
        Department department = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", id));
        return mapToDTO(department);
    }

    @Transactional(readOnly = true)
    @Cacheable(value = "departments", key = "'all'")
    public List<DepartmentDTO> getAllDepartments() {
        return departmentRepository.findAllActive().stream()
                .map(this::mapToDTO)
                .toList();
    }

    @CacheEvict(value = "departments", allEntries = true)
    public void evictDepartmentsCache() {}

    @Transactional(readOnly = true)
    public List<DepartmentDTO> getDepartmentsByFloor(Integer floor) {
        return departmentRepository.findActiveByFloor(floor).stream()
                .map(this::mapToDTO)
                .toList();
    }

    private DepartmentDTO mapToDTO(Department department) {
        long doctorCount = doctorRepository.findByDepartmentId(department.getId()).size();
        
        return DepartmentDTO.builder()
                .id(department.getId())
                .name(department.getName())
                .description(department.getDescription())
                .floorNumber(department.getFloorNumber())
                .isActive(department.getIsActive())
                .doctorCount(doctorCount)
                .build();
    }
}
