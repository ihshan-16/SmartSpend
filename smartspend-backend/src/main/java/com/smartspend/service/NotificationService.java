package com.smartspend.service;

import com.smartspend.dto.NotificationDto.*;
import com.smartspend.entity.Notification;
import com.smartspend.entity.NotificationType;
import com.smartspend.exception.ResourceNotFoundException;
import com.smartspend.repository.NotificationRepository;
import com.smartspend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NotificationService {

    private final NotificationRepository notifications;
    private final UserRepository users;

    public NotificationService(NotificationRepository notifications, UserRepository users) {
        this.notifications = notifications;
        this.users = users;
    }

    /** If alertKey is given and already used for this user, nothing is created (prevents duplicate alerts). */
    @Transactional
    public void create(Long uid, NotificationType type, String message, String alertKey) {
        if (alertKey != null && notifications.existsByUserIdAndAlertKey(uid, alertKey)) return;
        Notification n = new Notification();
        n.setUser(users.getReferenceById(uid));
        n.setType(type);
        n.setMessage(message);
        n.setAlertKey(alertKey);
        notifications.save(n);
    }

    @Transactional(readOnly = true)
    public NotificationList list(Long uid) {
        var items = notifications.findTop30ByUserIdOrderByCreatedAtDesc(uid).stream()
                .map(NotificationResponse::from).toList();
        return new NotificationList(notifications.countByUserIdAndSeenFalse(uid), items);
    }

    @Transactional
    public void markSeen(Long uid, Long id) {
        Notification n = notifications.findByIdAndUserId(id, uid)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));
        n.setSeen(true);
    }

    @Transactional
    public void markAllSeen(Long uid) {
        notifications.markAllSeen(uid);
    }
}
