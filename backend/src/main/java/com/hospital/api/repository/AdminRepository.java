package com.hospital.api.repository;

import com.hospital.api.entity.Admin;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface AdminRepository extends JpaRepository<Admin, UUID> {

    Optional<Admin> findByUserId(UUID userId);

    Optional<Admin> findByEmployeeId(String employeeId);

    @Query("SELECT a FROM Admin a WHERE a.deletedAt IS NULL")
    List<Admin> findAllActive();

    @Query("SELECT COUNT(a) FROM Admin a WHERE a.deletedAt IS NULL")
    Long countActive();
}
