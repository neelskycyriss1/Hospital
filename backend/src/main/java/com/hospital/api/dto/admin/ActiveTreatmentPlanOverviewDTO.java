package com.hospital.api.dto.admin;

import lombok.*;

import java.time.LocalDate;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ActiveTreatmentPlanOverviewDTO {
    private UUID planId;
    private String planName;
    private UUID patientId;
    private String patientName;
    private String patientMrn;
    private UUID doctorId;
    private String doctorName;
    private String departmentName;
    private Integer currentStageIndex;
    private String currentStageName;
    private Integer totalStages;
    private String status;
    private LocalDate startDate;
    private LocalDate expectedEndDate;
}