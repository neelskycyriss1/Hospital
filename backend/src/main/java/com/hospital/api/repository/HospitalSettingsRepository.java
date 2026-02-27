package com.hospital.api.repository;

import com.hospital.api.entity.HospitalSettings;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface HospitalSettingsRepository extends JpaRepository<HospitalSettings, UUID> {

    Optional<HospitalSettings> findBySettingKey(String settingKey);

    @Query("SELECT h FROM HospitalSettings h WHERE h.isActive = true ORDER BY h.category, h.settingKey")
    List<HospitalSettings> findAllActive();

    @Query("SELECT h FROM HospitalSettings h WHERE h.category = :category AND h.isActive = true ORDER BY h.settingKey")
    List<HospitalSettings> findByCategory(String category);

    boolean existsBySettingKey(String settingKey);
}
