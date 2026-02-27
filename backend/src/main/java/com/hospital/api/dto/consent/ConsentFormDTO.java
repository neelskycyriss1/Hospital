package com.hospital.api.dto.consent;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ConsentFormDTO {
    private UUID id;
    private String name;
    private String description;
    private String content;
    private Integer version;
    private String formType;
    private Boolean isActive;
    private Instant createdAt;
}
