package com.hospital.api.controller;

import com.hospital.api.dto.common.ApiResponse;
import com.hospital.api.service.AiSuggestionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/ai")
@RequiredArgsConstructor
@Tag(name = "AI Suggestions", description = "Rule-based clinical suggestions for doctors")
public class AiSuggestionController {

    private final AiSuggestionService aiSuggestionService;

    @GetMapping("/suggestions/patient/{patientId}")
    @Operation(summary = "Get AI-based suggestions for a patient")
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<String>>> getSuggestions(@PathVariable UUID patientId) {
        List<String> suggestions = aiSuggestionService.getSuggestions(patientId);
        return ResponseEntity.ok(ApiResponse.success(suggestions));
    }
}
