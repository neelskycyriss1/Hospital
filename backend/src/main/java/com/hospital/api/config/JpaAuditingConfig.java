package com.hospital.api.config;

import jakarta.persistence.EntityManagerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

/**
 * Enables JPA auditing only when a full JPA context (EntityManagerFactory) is available.
 * This prevents slice tests (e.g. @WebMvcTest) from loading JPA auditing and failing
 * with "JPA metamodel must not be empty" when no entities are loaded.
 */
@Configuration
@ConditionalOnBean(EntityManagerFactory.class)
@EnableJpaAuditing
public class JpaAuditingConfig {
}
