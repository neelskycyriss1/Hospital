package com.hospital.api.controller;

import com.hospital.api.dto.common.ApiResponse;
import com.hospital.api.dto.pharmacy.MedicineDTO;
import com.hospital.api.service.MedicineService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/medicines")
@RequiredArgsConstructor
@Tag(name = "Medicines", description = "Medicine inventory management APIs")
public class MedicineController {

    private final MedicineService medicineService;

    @GetMapping
    @Operation(summary = "List all active medicines")
    public ResponseEntity<ApiResponse<List<MedicineDTO>>> getAllMedicines() {
        List<MedicineDTO> medicines = medicineService.getAllActiveMedicines();
        return ResponseEntity.ok(ApiResponse.success(medicines));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get medicine by ID")
    public ResponseEntity<ApiResponse<MedicineDTO>> getMedicine(@PathVariable UUID id) {
        MedicineDTO medicine = medicineService.getMedicineById(id);
        return ResponseEntity.ok(ApiResponse.success(medicine));
    }

    @PostMapping
    @Operation(summary = "Create a new medicine")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<MedicineDTO>> createMedicine(@Valid @RequestBody MedicineDTO request) {
        MedicineDTO medicine = medicineService.createMedicine(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Medicine created successfully", medicine));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a medicine")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<MedicineDTO>> updateMedicine(
            @PathVariable UUID id,
            @Valid @RequestBody MedicineDTO request) {
        MedicineDTO medicine = medicineService.updateMedicine(id, request);
        return ResponseEntity.ok(ApiResponse.success("Medicine updated successfully", medicine));
    }

    @GetMapping("/search")
    @Operation(summary = "Search medicines by name or generic name")
    public ResponseEntity<ApiResponse<List<MedicineDTO>>> searchMedicines(@RequestParam("q") String query) {
        List<MedicineDTO> medicines = medicineService.searchMedicines(query);
        return ResponseEntity.ok(ApiResponse.success(medicines));
    }

    @GetMapping("/low-stock")
    @Operation(summary = "Get medicines with low stock")
    @PreAuthorize("hasAnyRole('ADMIN', 'PHARMACY_STAFF')")
    public ResponseEntity<ApiResponse<List<MedicineDTO>>> getLowStockMedicines() {
        List<MedicineDTO> medicines = medicineService.getLowStockMedicines();
        return ResponseEntity.ok(ApiResponse.success(medicines));
    }

    @PutMapping("/{id}/stock")
    @Operation(summary = "Adjust medicine stock")
    @PreAuthorize("hasAnyRole('ADMIN', 'PHARMACY_STAFF')")
    public ResponseEntity<ApiResponse<MedicineDTO>> adjustStock(
            @PathVariable UUID id,
            @RequestBody Map<String, Integer> body) {
        int quantity = body.get("quantity");
        MedicineDTO medicine = medicineService.adjustStock(id, quantity);
        return ResponseEntity.ok(ApiResponse.success("Stock adjusted successfully", medicine));
    }
}
