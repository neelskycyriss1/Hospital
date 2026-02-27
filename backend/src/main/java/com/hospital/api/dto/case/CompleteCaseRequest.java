package com.hospital.api.dto.casecompletion;

import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CompleteCaseRequest {
    @NotNull(message = "Exit summary is required")
    private UUID exitSummaryId;

    private Boolean generateBill;
    private String paymentMethod;
}
