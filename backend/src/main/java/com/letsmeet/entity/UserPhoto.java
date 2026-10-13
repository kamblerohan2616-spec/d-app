package com.letsmeet.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_photos", indexes = {
        @Index(name = "idx_photos_user_primary", columnList = "user_id, is_primary")
})
public class UserPhoto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "photo_url", nullable = false, length = 1024)
    private String photoUrl;

    @Column(name = "thumbnail_url", length = 1024)
    private String thumbnailUrl;

    @Column(name = "is_primary")
    private Boolean isPrimary = false;

    @Column(name = "display_order")
    private Integer displayOrder = 0;

    @Column(name = "moderation_status", length = 30)
    private String moderationStatus = "APPROVED";

    @Column(name = "is_private", nullable = false)
    private Boolean isPrivate = false;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public UserPhoto() {}

    public UserPhoto(User user, String photoUrl, Boolean isPrimary) {
        this.user = user;
        this.photoUrl = photoUrl;
        this.isPrimary = isPrimary;
        this.isPrivate = false;
    }

    public UserPhoto(UserProfile profile, String photoUrl, boolean isPrimary, boolean isPrivate, int displayOrder) {
        this.user = profile != null ? profile.getUser() : null;
        this.photoUrl = photoUrl;
        this.isPrimary = isPrimary;
        this.isPrivate = isPrivate;
        this.displayOrder = displayOrder;
        this.moderationStatus = "APPROVED";
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public UserProfile getProfile() {
        return user != null ? user.getProfile() : null;
    }

    public String getPhotoUrl() { return photoUrl; }
    public void setPhotoUrl(String photoUrl) { this.photoUrl = photoUrl; }

    public String getThumbnailUrl() { return thumbnailUrl; }
    public void setThumbnailUrl(String thumbnailUrl) { this.thumbnailUrl = thumbnailUrl; }

    public Boolean getIsPrimary() { return isPrimary; }
    public boolean isPrimary() { return Boolean.TRUE.equals(isPrimary); }
    public void setIsPrimary(Boolean isPrimary) { this.isPrimary = isPrimary; }
    public void setPrimary(boolean isPrimary) { this.isPrimary = isPrimary; }

    public boolean isPrivate() { return Boolean.TRUE.equals(isPrivate); }
    public void setPrivate(boolean isPrivate) { this.isPrivate = isPrivate; }

    public boolean isApproved() { return "APPROVED".equalsIgnoreCase(moderationStatus); }
    public void setApproved(boolean approved) { this.moderationStatus = approved ? "APPROVED" : "PENDING"; }

    public Integer getDisplayOrder() { return displayOrder; }
    public void setDisplayOrder(Integer displayOrder) { this.displayOrder = displayOrder; }

    public String getModerationStatus() { return moderationStatus; }
    public void setModerationStatus(String moderationStatus) { this.moderationStatus = moderationStatus; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
