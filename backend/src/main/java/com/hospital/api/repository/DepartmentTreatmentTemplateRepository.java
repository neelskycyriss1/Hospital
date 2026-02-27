package com.hospital.api.repository;

import com.hospital.api.entity.DepartmentTreatmentTemplate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface DepartmentTreatmentTemplateRepository extends JpaRepository<DepartmentTreatmentTemplate, UUID> {

    @Query("SELECT dtt FROM DepartmentTreatmentTemplate dtt WHERE dtt.department.id = :departmentId AND dtt.isActive = true AND dtt.deletedAt IS NULL ORDER BY dtt.templateName")
    List<DepartmentTreatmentTemplate> findByDepartmentIdAndActive(@Param("departmentId") UUID departmentId);

    @Query("SELECT dtt FROM DepartmentTreatmentTemplate dtt WHERE dtt.department.id = :departmentId AND dtt.deletedAt IS NULL ORDER BY dtt.templateName")
    List<DepartmentTreatmentTemplate> findByDepartmentId(@Param("departmentId") UUID departmentId);

    @Query("SELECT dtt FROM DepartmentTreatmentTemplate dtt WHERE dtt.deletedAt IS NULL ORDER BY dtt.department.name, dtt.templateName")
    List<DepartmentTreatmentTemplate> findAllActive();

    @Query("SELECT dtt FROM DepartmentTreatmentTemplate dtt WHERE dtt.isActive = true AND dtt.deletedAt IS NULL ORDER BY dtt.department.name, dtt.templateName")
    List<DepartmentTreatmentTemplate> findAllActiveAndEnabled();

    boolean existsByTemplateNameIgnoreCase(String templateName);
}
