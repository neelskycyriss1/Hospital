package com.hospital.api.dto.treatment;

import lombok.*;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateMilestoneRequest {
    private String milestoneName;
    private String description;
    private LocalDate targetDate;
    private String notes;
}