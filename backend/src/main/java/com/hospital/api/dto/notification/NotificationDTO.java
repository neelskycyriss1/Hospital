package com.hospital.api.dto.notification;

import com.hospital.api.enums.NotificationStatus;
import com.hospital.api.enums.NotificationType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationDTO {

    private UUID id;
    private NotificationType type;
    private String title;
    private String message;
    private Map<String, Object> data;
    private NotificationStatus status;
    private Boolean isRead;
    private Instant readAt;
    private Instant createdAt;
}
