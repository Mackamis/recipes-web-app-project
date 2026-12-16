package rs.ac.uns.ftn.recipes.controller;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import rs.ac.uns.ftn.recipes.dto.NotificationRequest;
import rs.ac.uns.ftn.recipes.dto.NotificationResponse;
import rs.ac.uns.ftn.recipes.model.User;
import rs.ac.uns.ftn.recipes.service.NotificationService;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping(value = "/api/notifications", produces = MediaType.APPLICATION_JSON_VALUE)
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public List<NotificationResponse> getNotifications(Authentication authentication) {
        return notificationService.findAllForUser((User) authentication.getPrincipal());
    }

    @GetMapping("/unread-count")
    public Map<String, Long> getUnreadCount(Authentication authentication) {
        return Map.of("count", notificationService.countUnreadForUser((User) authentication.getPrincipal()));
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<NotificationResponse> createNotification(
            @Valid @RequestBody NotificationRequest request,
            Authentication authentication) {
        NotificationResponse created = notificationService.create(
                request,
                (User) authentication.getPrincipal()
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PatchMapping("/{id}/read")
    public NotificationResponse setReadStatus(
            @PathVariable Long id,
            @RequestParam boolean read,
            Authentication authentication) {
        return notificationService.setReadStatus(
                id,
                read,
                (User) authentication.getPrincipal()
        );
    }

    @PatchMapping("/read-all")
    public ResponseEntity<Void> markAllAsRead(Authentication authentication) {
        notificationService.markAllAsRead((User) authentication.getPrincipal());
        return ResponseEntity.noContent().build();
    }
}
