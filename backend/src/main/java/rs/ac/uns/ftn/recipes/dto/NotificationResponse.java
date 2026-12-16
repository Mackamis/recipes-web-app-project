package rs.ac.uns.ftn.recipes.dto;

import java.time.LocalDateTime;

import rs.ac.uns.ftn.recipes.model.Notification;
import rs.ac.uns.ftn.recipes.model.NotificationType;

public class NotificationResponse {

    private Long id;
    private NotificationType type;
    private String title;
    private String message;
    private String targetUrl;
    private boolean read;
    private LocalDateTime createdAt;

    public NotificationResponse(Notification notification) {
        this.id = notification.getId();
        this.type = notification.getType();
        this.title = notification.getTitle();
        this.message = notification.getMessage();
        this.targetUrl = notification.getTargetUrl();
        this.read = notification.isRead();
        this.createdAt = notification.getCreatedAt();
    }

    public Long getId() {
        return id;
    }

    public NotificationType getType() {
        return type;
    }

    public String getTitle() {
        return title;
    }

    public String getMessage() {
        return message;
    }

    public String getTargetUrl() {
        return targetUrl;
    }

    public boolean isRead() {
        return read;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
