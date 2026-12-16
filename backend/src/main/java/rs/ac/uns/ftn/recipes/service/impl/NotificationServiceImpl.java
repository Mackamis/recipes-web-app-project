package rs.ac.uns.ftn.recipes.service.impl;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import rs.ac.uns.ftn.recipes.dto.NotificationRequest;
import rs.ac.uns.ftn.recipes.dto.NotificationResponse;
import rs.ac.uns.ftn.recipes.exception.ResourceNotFoundException;
import rs.ac.uns.ftn.recipes.model.Notification;
import rs.ac.uns.ftn.recipes.model.NotificationType;
import rs.ac.uns.ftn.recipes.model.User;
import rs.ac.uns.ftn.recipes.repository.NotificationRepository;
import rs.ac.uns.ftn.recipes.service.NotificationService;

import java.util.List;

@Service
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationServiceImpl(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<NotificationResponse> findAllForUser(User user) {
        return notificationRepository.findAllByRecipientIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(NotificationResponse::new)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public long countUnreadForUser(User user) {
        return notificationRepository.countByRecipientIdAndReadFalse(user.getId());
    }

    @Override
    @Transactional
    public NotificationResponse create(NotificationRequest request, User recipient) {
        Notification notification = new Notification();
        notification.setRecipient(recipient);
        notification.setType(request.getType());
        notification.setTitle(request.getTitle().trim());
        notification.setMessage(request.getMessage().trim());
        notification.setTargetUrl(normalizeTargetUrl(request.getTargetUrl()));
        notification.setRead(false);
        return new NotificationResponse(notificationRepository.save(notification));
    }

    @Override
    @Transactional
    public NotificationResponse setReadStatus(Long notificationId, boolean read, User recipient) {
        Notification notification = notificationRepository
                .findByIdAndRecipientId(notificationId, recipient.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found."));
        notification.setRead(read);
        return new NotificationResponse(notificationRepository.save(notification));
    }

    @Override
    @Transactional
    public void markAllAsRead(User recipient) {
        List<Notification> notifications = notificationRepository
                .findAllByRecipientIdOrderByCreatedAtDesc(recipient.getId());
        notifications.stream()
                .filter(notification -> !notification.isRead())
                .forEach(notification -> notification.setRead(true));
        notificationRepository.saveAll(notifications);
    }

    @Override
    @Transactional
    public Notification createForUser(User recipient, NotificationType type, String title, String message, String targetUrl) {
        Notification notification = new Notification();
        notification.setRecipient(recipient);
        notification.setType(type);
        notification.setTitle(title.trim());
        notification.setMessage(message.trim());
        notification.setTargetUrl(normalizeTargetUrl(targetUrl));
        notification.setRead(false);
        return notificationRepository.save(notification);
    }

    private String normalizeTargetUrl(String targetUrl) {
        if (targetUrl == null || targetUrl.isBlank()) {
            return null;
        }
        String value = targetUrl.trim();
        if (!value.startsWith("/") || value.startsWith("//")) {
            return null;
        }
        return value;
    }
}
