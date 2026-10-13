package com.letsmeet.entity;

import com.letsmeet.entity.enums.MatchmakerRecommendationStatus;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "matchmaker_recommendations", indexes = {
    @Index(name = "idx_mm_rec_user", columnList = "user_id"),
    @Index(name = "idx_mm_rec_status", columnList = "status")
})
public class MatchmakerRecommendation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "candidate_id", nullable = false)
    private User candidate;

    @Column(name = "matchmaker_id", nullable = false)
    private Long matchmakerId;

    @Column(name = "compatibility_score")
    private Integer compatibilityScore;

    @Column(nullable = false, length = 500)
    private String reason;

    @Column(name = "matchmaker_note", columnDefinition = "TEXT")
    private String matchmakerNote;

    @Column(name = "private_note", columnDefinition = "TEXT")
    private String privateNote;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    private MatchmakerRecommendationStatus status = MatchmakerRecommendationStatus.RECOMMENDED;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public MatchmakerRecommendation() {}

    public MatchmakerRecommendation(User user, User candidate, Long matchmakerId,
                                    Integer compatibilityScore, String reason,
                                    String matchmakerNote, String privateNote) {
        this.user = user;
        this.candidate = candidate;
        this.matchmakerId = matchmakerId;
        this.compatibilityScore = compatibilityScore;
        this.reason = reason;
        this.matchmakerNote = matchmakerNote;
        this.privateNote = privateNote;
        this.status = MatchmakerRecommendationStatus.RECOMMENDED;
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public User getCandidate() { return candidate; }
    public void setCandidate(User candidate) { this.candidate = candidate; }
    public Long getMatchmakerId() { return matchmakerId; }
    public void setMatchmakerId(Long matchmakerId) { this.matchmakerId = matchmakerId; }
    public Integer getCompatibilityScore() { return compatibilityScore; }
    public void setCompatibilityScore(Integer compatibilityScore) { this.compatibilityScore = compatibilityScore; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
    public String getMatchmakerNote() { return matchmakerNote; }
    public void setMatchmakerNote(String matchmakerNote) { this.matchmakerNote = matchmakerNote; }
    public String getPrivateNote() { return privateNote; }
    public void setPrivateNote(String privateNote) { this.privateNote = privateNote; }
    public MatchmakerRecommendationStatus getStatus() { return status; }
    public void setStatus(MatchmakerRecommendationStatus status) { this.status = status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
