package com.hospital.api.dto.treatment;

import lombok.*;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ActiveTreatmentStageSummaryDTO {
    private UUID planId;
    private String planName;
    /** 1-based current stage index (e.g. 2 = Stage 2 of N) */
    private Integer currentStageIndex;
    private String currentStageName;
    private Integer totalStages;
    private String planStatus;
}