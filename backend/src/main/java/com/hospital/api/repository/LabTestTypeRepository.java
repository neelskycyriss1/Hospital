package com.hospital.api.repository;

import com.hospital.api.entity.LabTestType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface LabTestTypeRepository extends JpaRepository<LabTestType, UUID> {

    @Query("SELECT l FROM LabTestType l WHERE l.isActive = true ORDER BY l.category, l.name")
    List<LabTestType> findAllActive();

    @Query("SELECT l FROM LabTestType l WHERE l.isActive = true AND l.category = :category ORDER BY l.name")
    List<LabTestType> findByCategory(@Param("category") String category);

    @Query("SELECT DISTINCT l.category FROM LabTestType l WHERE l.isActive = true AND l.category IS NOT NULL ORDER BY l.category")
    List<String> findAllCategories();

    boolean existsByNameIgnoreCase(String name);
}
