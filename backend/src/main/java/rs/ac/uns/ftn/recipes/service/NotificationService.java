package rs.ac.uns.ftn.recipes.service;

import rs.ac.uns.ftn.recipes.dto.NotificationRequest;
import rs.ac.uns.ftn.recipes.dto.NotificationResponse;
import rs.ac.uns.ftn.recipes.model.Notification;
import rs.ac.uns.ftn.recipes.model.User;
import rs.ac.uns.ftn.recipes.model.NotificationType;

import java.util.List;

public interface NotificationService {
    List<NotificationResponse> findAllForUser(User user);
    long countUnreadForUser(User user);
    NotificationResponse create(NotificationRequest request, User recipient);
    NotificationResponse setReadStatus(Long notificationId, boolean read, User recipient);
    void markAllAsRead(User recipient);
    Notification createForUser(User recipient, NotificationType type, String title, String message, String targetUrl);
}
