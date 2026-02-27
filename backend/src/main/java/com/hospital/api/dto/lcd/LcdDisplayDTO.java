package com.hospital.api.dto.lcd;

import lombok.*;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LcdDisplayDTO {
    private String departmentName;
    private String doctorName;
    private List<QueueEntryDTO> waitingQueue;
    private QueueEntryDTO currentlyServing;
    private int totalWaiting;
}
