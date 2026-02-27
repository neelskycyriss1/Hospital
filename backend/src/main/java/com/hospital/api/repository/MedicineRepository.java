package com.hospital.api.repository;

import com.hospital.api.entity.Medicine;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface MedicineRepository extends JpaRepository<Medicine, UUID> {

    List<Medicine> findByIsActiveTrueOrderByNameAsc();

    @Query("SELECT m FROM Medicine m WHERE m.isActive = true AND (LOWER(m.name) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(m.genericName) LIKE LOWER(CONCAT('%', :query, '%')))")
    List<Medicine> searchByNameOrGenericName(@Param("query") String query);

    @Query("SELECT m FROM Medicine m WHERE m.isActive = true AND m.stockQuantity <= m.reorderLevel ORDER BY m.stockQuantity ASC")
    List<Medicine> findLowStockMedicines();
}
