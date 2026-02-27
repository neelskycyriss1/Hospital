package com.hospital.api.service;

import com.hospital.api.dto.pharmacy.MedicineDTO;
import com.hospital.api.entity.Medicine;
import com.hospital.api.exception.BadRequestException;
import com.hospital.api.exception.ResourceNotFoundException;
import com.hospital.api.repository.MedicineRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class MedicineService {

    private final MedicineRepository medicineRepository;

    @Transactional
    public MedicineDTO createMedicine(MedicineDTO request) {
        Medicine medicine = Medicine.builder()
                .name(request.getName())
                .genericName(request.getGenericName())
                .category(request.getCategory())
                .manufacturer(request.getManufacturer())
                .unitPrice(request.getUnitPrice())
                .stockQuantity(request.getStockQuantity() != null ? request.getStockQuantity() : 0)
                .reorderLevel(request.getReorderLevel() != null ? request.getReorderLevel() : 10)
                .unit(request.getUnit() != null ? request.getUnit() : "tablet")
                .batchNumber(request.getBatchNumber())
                .expiryDate(request.getExpiryDate())
                .build();

        medicine = medicineRepository.save(medicine);
        log.info("Medicine created: {}", medicine.getName());
        return mapToDTO(medicine);
    }

    @Transactional
    public MedicineDTO updateMedicine(UUID id, MedicineDTO request) {
        Medicine medicine = medicineRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Medicine", "id", id));

        medicine.setName(request.getName());
        medicine.setGenericName(request.getGenericName());
        medicine.setCategory(request.getCategory());
        medicine.setManufacturer(request.getManufacturer());
        medicine.setUnitPrice(request.getUnitPrice());
        medicine.setStockQuantity(request.getStockQuantity());
        medicine.setReorderLevel(request.getReorderLevel());
        medicine.setUnit(request.getUnit());
        medicine.setBatchNumber(request.getBatchNumber());
        medicine.setExpiryDate(request.getExpiryDate());
        if (request.getIsActive() != null) {
            medicine.setIsActive(request.getIsActive());
        }

        medicine = medicineRepository.save(medicine);
        log.info("Medicine updated: {}", medicine.getName());
        return mapToDTO(medicine);
    }

    @Transactional(readOnly = true)
    public MedicineDTO getMedicineById(UUID id) {
        Medicine medicine = medicineRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Medicine", "id", id));
        return mapToDTO(medicine);
    }

    @Transactional(readOnly = true)
    public List<MedicineDTO> getAllActiveMedicines() {
        return medicineRepository.findByIsActiveTrueOrderByNameAsc().stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<MedicineDTO> searchMedicines(String query) {
        return medicineRepository.searchByNameOrGenericName(query).stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<MedicineDTO> getLowStockMedicines() {
        return medicineRepository.findLowStockMedicines().stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Transactional
    public MedicineDTO adjustStock(UUID medicineId, int quantity) {
        Medicine medicine = medicineRepository.findById(medicineId)
                .orElseThrow(() -> new ResourceNotFoundException("Medicine", "id", medicineId));

        int newQuantity = medicine.getStockQuantity() + quantity;
        if (newQuantity < 0) {
            throw new BadRequestException("Insufficient stock. Current: " + medicine.getStockQuantity() + ", requested adjustment: " + quantity);
        }

        medicine.setStockQuantity(newQuantity);
        medicine = medicineRepository.save(medicine);
        log.info("Stock adjusted for medicine {}: {} -> {}", medicine.getName(), medicine.getStockQuantity() - quantity, newQuantity);
        return mapToDTO(medicine);
    }

    private MedicineDTO mapToDTO(Medicine medicine) {
        return MedicineDTO.builder()
                .id(medicine.getId())
                .name(medicine.getName())
                .genericName(medicine.getGenericName())
                .category(medicine.getCategory())
                .manufacturer(medicine.getManufacturer())
                .unitPrice(medicine.getUnitPrice())
                .stockQuantity(medicine.getStockQuantity())
                .reorderLevel(medicine.getReorderLevel())
                .unit(medicine.getUnit())
                .batchNumber(medicine.getBatchNumber())
                .expiryDate(medicine.getExpiryDate())
                .isActive(medicine.getIsActive())
                .build();
    }
}
