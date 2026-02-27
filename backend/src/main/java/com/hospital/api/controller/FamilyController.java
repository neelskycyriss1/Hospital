package com.hospital.api.controller;

import com.hospital.api.dto.common.ApiResponse;
import com.hospital.api.dto.family.CreateFamilyLinkRequest;
import com.hospital.api.dto.family.FamilyLinkDTO;
import com.hospital.api.service.FamilyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/family")
@RequiredArgsConstructor
@Tag(name = "Family Dashboard", description = "Family linking and management APIs")
public class FamilyController {

    private final FamilyService familyService;

    @PostMapping("/{patientId}/link")
    @Operation(summary = "Link a family member")
    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR')")
    public ResponseEntity<ApiResponse<FamilyLinkDTO>> linkFamily(
            @PathVariable UUID patientId,
            @Valid @RequestBody CreateFamilyLinkRequest request) {
        FamilyLinkDTO link = familyService.linkFamily(patientId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Family member linked", link));
    }

    @GetMapping("/{patientId}/members")
    @Operation(summary = "Get family members")
    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR', 'PATIENT')")
    public ResponseEntity<ApiResponse<List<FamilyLinkDTO>>> getFamilyMembers(@PathVariable UUID patientId) {
        List<FamilyLinkDTO> members = familyService.getFamilyMembers(patientId);
        return ResponseEntity.ok(ApiResponse.success(members));
    }

    @DeleteMapping("/link/{linkId}")
    @Operation(summary = "Unlink a family member")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> unlinkFamily(@PathVariable UUID linkId) {
        familyService.unlinkFamily(linkId);
        return ResponseEntity.ok(ApiResponse.success("Family member unlinked", null));
    }
}
