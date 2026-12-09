package com.smartspend.dto;

import com.smartspend.entity.Notification;
import com.smartspend.entity.NotificationType;
import java.time.LocalDateTime;
import java.util.List;

public final class NotificationDto {
    private NotificationDto() {}

    public record NotificationResponse(Long id, NotificationType type, String message, boolean seen, LocalDateTime createdAt) {
        public static NotificationResponse from(Notification n) {
            return new NotificationResponse(n.getId(), n.getType(), n.getMessage(), n.isSeen(), n.getCreatedAt());
        }
    }

    public record NotificationList(long unreadCount, List<NotificationResponse> items) {}
}
