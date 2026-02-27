package com.hospital.api.controller;

import com.hospital.api.dto.common.ApiResponse;
import com.hospital.api.dto.lcd.LcdDisplayDTO;
import com.hospital.api.service.LcdDisplayService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/lcd")
@RequiredArgsConstructor
@Tag(name = "LCD Display", description = "Public LCD queue display APIs")
public class LcdDisplayController {

    private final LcdDisplayService lcdDisplayService;

    @GetMapping("/department/{departmentId}")
    @Operation(summary = "Get department queue display for LCD screens")
    public ResponseEntity<ApiResponse<LcdDisplayDTO>> getDepartmentDisplay(@PathVariable UUID departmentId) {
        LcdDisplayDTO display = lcdDisplayService.getDepartmentDisplay(departmentId);
        return ResponseEntity.ok(ApiResponse.success(display));
    }

    @GetMapping("/doctor/{doctorId}")
    @Operation(summary = "Get doctor queue display for LCD screens")
    public ResponseEntity<ApiResponse<LcdDisplayDTO>> getDoctorDisplay(@PathVariable UUID doctorId) {
        LcdDisplayDTO display = lcdDisplayService.getDoctorDisplay(doctorId);
        return ResponseEntity.ok(ApiResponse.success(display));
    }

    @GetMapping("/all")
    @Operation(summary = "Get all department queue displays for LCD screens")
    public ResponseEntity<ApiResponse<List<LcdDisplayDTO>>> getAllDisplays() {
        List<LcdDisplayDTO> displays = lcdDisplayService.getAllDepartmentDisplays();
        return ResponseEntity.ok(ApiResponse.success(displays));
    }
}
