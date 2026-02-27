package com.hospital.api.controller;

import com.hospital.api.dto.common.ApiResponse;
import com.hospital.api.dto.config.FeatureConfigDTO;
import com.hospital.api.service.FeatureConfigService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * Config API for feature toggles and profile sections.
 * Used by frontend to conditionally render modules (Lab, Pharmacy, LCD, Scratchpad, etc.).
 */
@RestController
@RequestMapping("/config")
@RequiredArgsConstructor
@Tag(name = "Config", description = "Feature and configuration APIs")
public class ConfigController {

    private final FeatureConfigService featureConfigService;

    @Value("${app.session.timeout-minutes:30}")
    private int sessionTimeoutMinutes;

    @GetMapping("/features")
    @Operation(summary = "Get active feature toggles and profile sections (for UI conditional rendering)")
    public ResponseEntity<ApiResponse<FeatureConfigDTO>> getFeatures() {
        FeatureConfigDTO dto = featureConfigService.getActiveFeatures();
        return ResponseEntity.ok(ApiResponse.success("Feature config", dto));
    }

    @GetMapping("/session-timeout")
    @Operation(summary = "Get session timeout configuration in minutes")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSessionTimeout() {
        Map<String, Object> config = Map.of("sessionTimeoutMinutes", sessionTimeoutMinutes);
        return ResponseEntity.ok(ApiResponse.success(config));
    }
}
