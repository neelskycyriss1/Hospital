package com.hospital.api.dto.billing;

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
public class ReminderDTO {
    private UUID id;
    private UUID patientId;
    private String patientName;
    private UUID invoiceId;
    private String reminderType;
    private String message;
    private String sentVia;
    private Instant sentAt;
}
