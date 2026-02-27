package com.hospital.api.controller;

import com.hospital.api.dto.casefile.CaseFileDTO;
import com.hospital.api.dto.common.ApiResponse;
import com.hospital.api.service.CaseFileService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/public/case-file")
@RequiredArgsConstructor
@Tag(name = "Public Case File", description = "Public access to shared case files via token")
public class PublicCaseFileController {

    private final CaseFileService caseFileService;

    @GetMapping("/{token}")
    @Operation(summary = "Get case file by shareable token (no authentication required)")
    public ResponseEntity<ApiResponse<CaseFileDTO>> getCaseFileByToken(@PathVariable String token) {
        CaseFileDTO caseFile = caseFileService.getCaseFileByToken(token);
        return ResponseEntity.ok(ApiResponse.success(caseFile));
    }
}
