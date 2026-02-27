package com.hospital.api.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UuidGenerator;

import java.time.Instant;
import java.util.UUID;

/**
 * Entity for storing time-limited shareable case file tokens.
 */
@Entity
@Table(name = "case_file_tokens")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CaseFileToken {

    @Id
    @UuidGenerator
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;

    @Column(name = "token", nullable = false, unique = true, length = 64)
    private String token;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    @Column(name = "created_at", nullable = false)
    @Builder.Default
    private Instant createdAt = Instant.now();

    @Column(name = "used_at")
    private Instant usedAt;

    @Column(name = "access_count")
    @Builder.Default
    private Integer accessCount = 0;

    @Column(name = "is_revoked")
    @Builder.Default
    private Boolean isRevoked = false;

    public boolean isValid() {
        return !isRevoked && Instant.now().isBefore(expiresAt);
    }

    public void incrementAccessCount() {
        this.accessCount++;
        if (this.usedAt == null) {
            this.usedAt = Instant.now();
        }
    }
}
