package com.letsmeet.service;

import com.letsmeet.dto.response.NotificationResponse;
import com.letsmeet.entity.Notification;
import com.letsmeet.entity.NotificationPreference;
import com.letsmeet.entity.User;
import com.letsmeet.exception.ForbiddenException;
import com.letsmeet.exception.ResourceNotFoundException;
import com.letsmeet.repository.NotificationPreferenceRepository;
import com.letsmeet.repository.NotificationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);

    private final NotificationRepository notificationRepository;
    private final NotificationPreferenceRepository preferenceRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @Autowired
    public NotificationService(NotificationRepository notificationRepository,
                               @Autowired(required = false) NotificationPreferenceRepository preferenceRepository,
                               @Autowired(required = false) SimpMessagingTemplate messagingTemplate) {
        this.notificationRepository = notificationRepository;
        this.preferenceRepository = preferenceRepository;
        this.messagingTemplate = messagingTemplate;
    }

    public NotificationService(NotificationRepository notificationRepository) {
        this(notificationRepository, null, null);
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> getUserNotifications(Long userId) {
        List<Notification> list = notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
        List<NotificationResponse> result = new ArrayList<>();
        for (Notification n : list) {
            result.add(new NotificationResponse(
                    n.getId(),
                    n.getType(),
                    n.getTitle(),
                    n.getMessage(),
                    n.getLink(),
                    n.isRead(),
                    n.getCreatedAt()
            ));
        }
        return result;
    }

    @Transactional(readOnly = true)
    public Page<NotificationResponse> getUserNotificationsPaged(Long userId, Pageable pageable) {
        Page<Notification> paged = notificationRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable);
        return paged.map(n -> new NotificationResponse(
                n.getId(),
                n.getType(),
                n.getTitle(),
                n.getMessage(),
                n.getLink(),
                n.isRead(),
                n.getCreatedAt()
        ));
    }

    @Transactional(readOnly = true)
    public long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }

    @Transactional
    public void markAsRead(Long userId, Long notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));

        if (!notification.getUser().getId().equals(userId)) {
            throw new ForbiddenException("Unauthorized to update this notification");
        }

        notification.setRead(true);
        notificationRepository.save(notification);
    }

    @Transactional
    public void markAllAsRead(Long userId) {
        notificationRepository.markAllAsRead(userId);
    }

    @Transactional
    public Notification sendNotification(User recipient, String type, String title, String message, String link) {
        if (recipient == null) {
            return null;
        }

        // Respect recipient delivery preferences
        if (preferenceRepository != null) {
            Optional<NotificationPreference> prefOpt = preferenceRepository.findByUserId(recipient.getId());
            if (prefOpt.isPresent()) {
                NotificationPreference pref = prefOpt.get();
                if (("LIKE".equalsIgnoreCase(type) || "CONNECTION_REQUEST".equalsIgnoreCase(type) || "SPECIAL_INTEREST".equalsIgnoreCase(type))
                        && !pref.isLikeNotifications()) {
                    return null;
                }
                if ("MATCH".equalsIgnoreCase(type) && !pref.isMatchNotifications()) {
                    return null;
                }
                if ("MESSAGE".equalsIgnoreCase(type) && !pref.isMessageNotifications()) {
                    return null;
                }
                if (("VERIFICATION_APPROVED".equalsIgnoreCase(type) || "VERIFICATION_REJECTED".equalsIgnoreCase(type))
                        && !pref.isVerificationNotifications()) {
                    return null;
                }
            }
        }

        Notification notification = new Notification(recipient, type, title, message, link);
        Notification saved = notificationRepository.save(notification);

        // Real-time STOMP WebSocket dispatch
        if (messagingTemplate != null) {
            try {
                NotificationResponse response = new NotificationResponse(
                        saved.getId(),
                        saved.getType(),
                        saved.getTitle(),
                        saved.getMessage(),
                        saved.getLink(),
                        saved.isRead(),
                        saved.getCreatedAt()
                );

                // Publish real-time notification to user personal channel
                messagingTemplate.convertAndSend("/topic/user." + recipient.getId() + ".notifications", response);

                // Publish real-time unread counter update
                long unread = notificationRepository.countByUserIdAndIsReadFalse(recipient.getId());
                messagingTemplate.convertAndSend("/topic/user." + recipient.getId() + ".unread-count", unread);
            } catch (Exception e) {
                log.debug("Real-time STOMP notification dispatch skipped: {}", e.getMessage());
            }
        }

        return saved;
    }
}