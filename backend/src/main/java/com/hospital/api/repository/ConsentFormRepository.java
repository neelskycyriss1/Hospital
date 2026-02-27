package com.hospital.api.repository;

import com.hospital.api.entity.ConsentForm;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ConsentFormRepository extends JpaRepository<ConsentForm, UUID> {

    List<ConsentForm> findByIsActiveTrue();
    List<ConsentForm> findByFormType(String formType);
    List<ConsentForm> findByFormTypeAndIsActiveTrue(String formType);
}
