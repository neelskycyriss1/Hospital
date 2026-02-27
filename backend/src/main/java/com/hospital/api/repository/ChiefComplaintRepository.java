package com.hospital.api.repository;

import com.hospital.api.entity.ChiefComplaint;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ChiefComplaintRepository extends JpaRepository<ChiefComplaint, UUID> {

    @Query("SELECT c FROM ChiefComplaint c LEFT JOIN FETCH c.department WHERE c.isActive = true ORDER BY c.displayOrder, c.name")
    List<ChiefComplaint> findAllActive();

    @Query("SELECT c FROM ChiefComplaint c LEFT JOIN FETCH c.department WHERE c.isActive = true AND c.category = :category ORDER BY c.displayOrder, c.name")
    List<ChiefComplaint> findByCategory(@Param("category") String category);

    @Query("SELECT c FROM ChiefComplaint c LEFT JOIN FETCH c.department WHERE c.isActive = true AND c.department.id = :departmentId ORDER BY c.displayOrder, c.name")
    List<ChiefComplaint> findByDepartmentId(@Param("departmentId") UUID departmentId);

    @Query("SELECT DISTINCT c.category FROM ChiefComplaint c WHERE c.isActive = true AND c.category IS NOT NULL ORDER BY c.category")
    List<String> findAllCategories();

    boolean existsByNameIgnoreCase(String name);
}