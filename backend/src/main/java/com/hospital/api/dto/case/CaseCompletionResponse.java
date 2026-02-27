package com.hospital.api.dto.casecompletion;

import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CaseCompletionResponse {
    private UUID appointmentId;
    private UUID exitSummaryId;
    private String exitSummaryNumber;
    private UUID paymentId;
    private String paymentTransactionId;
    private BigDecimal totalAmount;
    private List<BillItem> billItems;
    private Instant completedAt;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class BillItem {
        private String description;
        private BigDecimal amount;
        private String type; // CONSULTATION, LAB_ORDER
    }
}
