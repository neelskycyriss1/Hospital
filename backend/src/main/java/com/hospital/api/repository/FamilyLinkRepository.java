package com.hospital.api.repository;

import com.hospital.api.entity.FamilyLink;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface FamilyLinkRepository extends JpaRepository<FamilyLink, UUID> {

    @Query("SELECT fl FROM FamilyLink fl JOIN FETCH fl.linkedPatient lp JOIN FETCH lp.user WHERE fl.primaryPatient.id = :patientId AND fl.isActive = true")
    List<FamilyLink> findByPrimaryPatientId(@Param("patientId") UUID patientId);

    @Query("SELECT fl FROM FamilyLink fl JOIN FETCH fl.primaryPatient pp JOIN FETCH pp.user WHERE fl.linkedPatient.id = :patientId AND fl.isActive = true")
    List<FamilyLink> findByLinkedPatientId(@Param("patientId") UUID patientId);

    boolean existsByPrimaryPatientIdAndLinkedPatientId(UUID primaryId, UUID linkedId);
}
