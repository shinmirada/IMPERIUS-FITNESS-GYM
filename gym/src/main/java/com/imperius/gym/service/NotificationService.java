package com.imperius.gym.service;

import com.imperius.gym.dto.response.NotificationResponse;
import com.imperius.gym.entity.Notification;
import com.imperius.gym.entity.User;
import com.imperius.gym.exception.ResourceNotFoundException;
import com.imperius.gym.repository.NotificationRepository;
import com.imperius.gym.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<NotificationResponse> getNotifications(String email) {
        User user = getUser(email);
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional
    public NotificationResponse markAsRead(String email, Long notificationId) {
        User user = getUser(email);
        Notification notif = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notificación no encontrada"));

        if (!notif.getUser().getId().equals(user.getId())) {
            throw new ResourceNotFoundException("Notificación no encontrada");
        }

        notif.setRead(true);
        return toResponse(notificationRepository.save(notif));
    }

    @Transactional
    public void markAllAsRead(String email) {
        User user = getUser(email);
        List<Notification> unread = notificationRepository
                .findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().filter(n -> !n.isRead()).collect(Collectors.toList());
        unread.forEach(n -> n.setRead(true));
        notificationRepository.saveAll(unread);
    }

    /* ─── Helpers ─────────────────────────────────────────── */
    private NotificationResponse toResponse(Notification n) {
        return NotificationResponse.builder()
                .id(n.getId())
                .type(n.getType())
                .title(n.getTitle())
                .message(n.getMessage())
                .productId(n.getProductId())
                .read(n.isRead())
                .createdAt(n.getCreatedAt())
                .build();
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));
    }
}
