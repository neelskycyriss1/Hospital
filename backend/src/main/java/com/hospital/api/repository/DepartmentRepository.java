package com.hospital.api.repository;

import com.hospital.api.entity.Department;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface DepartmentRepository extends JpaRepository<Department, UUID> {

    Optional<Department> findByName(String name);

    boolean existsByName(String name);

    @Query("SELECT d FROM Department d WHERE d.isActive = true ORDER BY d.name")
    List<Department> findAllActive();

    @Query("SELECT d FROM Department d WHERE d.isActive = true AND d.floorNumber = :floor ORDER BY d.name")
    List<Department> findActiveByFloor(Integer floor);
}
