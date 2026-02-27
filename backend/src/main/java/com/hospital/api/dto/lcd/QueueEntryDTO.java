package com.hospital.api.dto.lcd;

import lombok.*;

import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class QueueEntryDTO {
    private UUID queueId;
    private Integer queueNumber;
    private String patientName;
    private String status;
    private Integer estimatedWaitMinutes;
}
