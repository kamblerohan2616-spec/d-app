package com.letsmeet.entity;

import com.letsmeet.entity.enums.ModerationAction;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "moderation_logs", indexes = {
    @Index(name = "idx_mod_target", columnList = "target_type, target_id")
})
public class ModerationLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "target_type", nullable = false, length = 50)
    private String targetType;

    @Column(name = "target_id", nullable = false)
    private Long targetId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    private ModerationAction action;

    @Column(columnDefinition = "TEXT")
    private String reason;

    @Column(name = "admin_id")
    private Long adminId;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public ModerationLog() {}

    public ModerationLog(String targetType, Long targetId, ModerationAction action, String reason, Long adminId) {
        this.targetType = targetType;
        this.targetId = targetId;
        this.action = action;
        this.reason = reason;
        this.adminId = adminId;
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public String getTargetType() { return targetType; }
    public Long getTargetId() { return targetId; }
    public ModerationAction getAction() { return action; }
    public String getReason() { return reason; }
    public Long getAdminId() { return adminId; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
