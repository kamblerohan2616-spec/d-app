package com.letsmeet.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "daily_like_usage", indexes = {
    @Index(name = "idx_daily_likes_user_date", columnList = "user_id, usage_date")
}, uniqueConstraints = {
    @UniqueConstraint(columnNames = {"user_id", "target_user_id", "usage_date"})
})
public class DailyLikeUsage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "target_user_id", nullable = false)
    private Long targetUserId;

    @Column(name = "usage_date", nullable = false)
    private LocalDate usageDate;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public DailyLikeUsage() {}

    public DailyLikeUsage(Long userId, Long targetUserId, LocalDate usageDate) {
        this.userId = userId;
        this.targetUserId = targetUserId;
        this.usageDate = usageDate;
    }

    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public Long getTargetUserId() { return targetUserId; }
    public LocalDate getUsageDate() { return usageDate; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
