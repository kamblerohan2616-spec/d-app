package com.letsmeet.entity;

import com.letsmeet.entity.enums.MatchmakerRequestStatus;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "matchmaker_requests", indexes = {
    @Index(name = "idx_mm_req_user", columnList = "user_id"),
    @Index(name = "idx_mm_req_status", columnList = "status")
})
public class MatchmakerRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "matchmaker_id")
    private Long matchmakerId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    private MatchmakerRequestStatus status = MatchmakerRequestStatus.PENDING;

    @Column(name = "preferences_summary", columnDefinition = "TEXT")
    private String preferencesSummary;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public MatchmakerRequest() {}

    public MatchmakerRequest(User user, String preferencesSummary) {
        this.user = user;
        this.preferencesSummary = preferencesSummary;
        this.status = MatchmakerRequestStatus.PENDING;
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public Long getMatchmakerId() { return matchmakerId; }
    public void setMatchmakerId(Long matchmakerId) { this.matchmakerId = matchmakerId; }
    public MatchmakerRequestStatus getStatus() { return status; }
    public void setStatus(MatchmakerRequestStatus status) { this.status = status; }
    public String getPreferencesSummary() { return preferencesSummary; }
    public void setPreferencesSummary(String preferencesSummary) { this.preferencesSummary = preferencesSummary; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
