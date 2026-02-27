package com.hospital.api.dto.family;

import lombok.*;

import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FamilyLinkDTO {
    private UUID id;
    private UUID primaryPatientId;
    private String primaryPatientName;
    private UUID linkedPatientId;
    private String linkedPatientName;
    private String relationship;
    private Boolean isActive;
}
