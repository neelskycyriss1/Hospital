package com.hospital.api.controller;

import com.hospital.api.dto.admin.ChiefComplaintDTO;
import com.hospital.api.dto.common.ApiResponse;
import com.hospital.api.entity.ChiefComplaint;
import com.hospital.api.repository.ChiefComplaintRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Public controller for chief complaints.
 * Allows patients to view available chief complaints during appointment booking.
 */
@RestController
@RequestMapping("/chief-complaints")
@RequiredArgsConstructor
@Tag(name = "Chief Complaints", description = "Public API for chief complaints")
public class ChiefComplaintController {

    private final ChiefComplaintRepository chiefComplaintRepository;

    @GetMapping
    @Operation(summary = "Get all active chief complaints")
    public ResponseEntity<ApiResponse<List<ChiefComplaintDTO>>> getAllChiefComplaints() {
        List<ChiefComplaintDTO> complaints = chiefComplaintRepository.findAllActive().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(complaints));
    }

    @GetMapping("/categories")
    @Operation(summary = "Get all chief complaint categories")
    public ResponseEntity<ApiResponse<List<String>>> getCategories() {
        List<String> categories = chiefComplaintRepository.findAllCategories();
        return ResponseEntity.ok(ApiResponse.success(categories));
    }

    @GetMapping("/by-category/{category}")
    @Operation(summary = "Get chief complaints by category")
    public ResponseEntity<ApiResponse<List<ChiefComplaintDTO>>> getByCategory(@PathVariable String category) {
        List<ChiefComplaintDTO> complaints = chiefComplaintRepository.findByCategory(category).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(complaints));
    }

    @GetMapping("/by-department/{departmentId}")
    @Operation(summary = "Get chief complaints by department")
    public ResponseEntity<ApiResponse<List<ChiefComplaintDTO>>> getByDepartment(@PathVariable UUID departmentId) {
        List<ChiefComplaintDTO> complaints = chiefComplaintRepository.findByDepartmentId(departmentId).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(complaints));
    }

    private ChiefComplaintDTO mapToDTO(ChiefComplaint complaint) {
        return ChiefComplaintDTO.builder()
                .id(complaint.getId())
                .name(complaint.getName())
                .description(complaint.getDescription())
                .category(complaint.getCategory())
                .departmentId(complaint.getDepartment() != null ? complaint.getDepartment().getId() : null)
                .departmentName(complaint.getDepartment() != null ? complaint.getDepartment().getName() : null)
                .isActive(complaint.getIsActive())
                .displayOrder(complaint.getDisplayOrder())
                .build();
    }
}
