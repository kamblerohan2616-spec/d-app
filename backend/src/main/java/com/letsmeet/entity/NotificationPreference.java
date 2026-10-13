package com.letsmeet.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "notification_preferences", indexes = {
        @Index(name = "idx_notif_pref_user_id", columnList = "user_id")
})
public class NotificationPreference {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false, unique = true)
    private Long userId;

    @Column(name = "match_notifications", nullable = false)
    private boolean matchNotifications = true;

    @Column(name = "message_notifications", nullable = false)
    private boolean messageNotifications = true;

    @Column(name = "like_notifications", nullable = false)
    private boolean likeNotifications = true;

    @Column(name = "verification_notifications", nullable = false)
    private boolean verificationNotifications = true;

    @Column(name = "marketing_notifications", nullable = false)
    private boolean marketingNotifications = false;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public NotificationPreference() {}

    public NotificationPreference(Long userId) {
        this.userId = userId;
        this.matchNotifications = true;
        this.messageNotifications = true;
        this.likeNotifications = true;
        this.verificationNotifications = true;
        this.marketingNotifications = false;
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public boolean isMatchNotifications() { return matchNotifications; }
    public void setMatchNotifications(boolean matchNotifications) { this.matchNotifications = matchNotifications; }

    public boolean isMessageNotifications() { return messageNotifications; }
    public void setMessageNotifications(boolean messageNotifications) { this.messageNotifications = messageNotifications; }

    public boolean isLikeNotifications() { return likeNotifications; }
    public void setLikeNotifications(boolean likeNotifications) { this.likeNotifications = likeNotifications; }

    public boolean isVerificationNotifications() { return verificationNotifications; }
    public void setVerificationNotifications(boolean verificationNotifications) { this.verificationNotifications = verificationNotifications; }

    public boolean isMarketingNotifications() { return marketingNotifications; }
    public void setMarketingNotifications(boolean marketingNotifications) { this.marketingNotifications = marketingNotifications; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}