package com.letsmeet.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "matches", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"user_one_id", "user_two_id"})
})
public class Match {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_one_id", nullable = false)
    private User userOne;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_two_id", nullable = false)
    private User userTwo;

    @Column(name = "compatibility_score", nullable = false)
    private Integer compatibilityScore;

    @Column(name = "compatibility_tier", length = 100)
    private String compatibilityTier = "Exceptional Resonance";

    @Column(name = "is_active")
    private Boolean isActive = true;

    @Column(name = "unmatched_by")
    private Long unmatchedBy;

    @Column(name = "unmatched_reason", length = 255)
    private String unmatchedReason;

    @Column(name = "matched_at", updatable = false)
    private LocalDateTime matchedAt = LocalDateTime.now();

    public Match() {}

    public Match(User userOne, User userTwo, Integer compatibilityScore) {
        this.userOne = userOne;
        this.userTwo = userTwo;
        this.compatibilityScore = compatibilityScore;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUserOne() { return userOne; }
    public void setUserOne(User userOne) { this.userOne = userOne; }

    public User getUserTwo() { return userTwo; }
    public void setUserTwo(User userTwo) { this.userTwo = userTwo; }

    public Integer getCompatibilityScore() { return compatibilityScore; }
    public void setCompatibilityScore(Integer compatibilityScore) { this.compatibilityScore = compatibilityScore; }

    public String getCompatibilityTier() { return compatibilityTier; }
    public void setCompatibilityTier(String compatibilityTier) { this.compatibilityTier = compatibilityTier; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }

    public Long getUnmatchedBy() { return unmatchedBy; }
    public void setUnmatchedBy(Long unmatchedBy) { this.unmatchedBy = unmatchedBy; }

    public String getUnmatchedReason() { return unmatchedReason; }
    public void setUnmatchedReason(String unmatchedReason) { this.unmatchedReason = unmatchedReason; }

    public LocalDateTime getMatchedAt() { return matchedAt; }
    public void setMatchedAt(LocalDateTime matchedAt) { this.matchedAt = matchedAt; }

    public User getOtherUser(Long currentUserId) {
        return userOne.getId().equals(currentUserId) ? userTwo : userOne;
    }

    public User getUser1() { return userOne; }
    public void setUser1(User u) { this.userOne = u; }

    public User getUser2() { return userTwo; }
    public void setUser2(User u) { this.userTwo = u; }

    public boolean isActive() { return Boolean.TRUE.equals(isActive); }
    public void setActive(boolean active) { this.isActive = active; }

    public LocalDateTime getCreatedAt() { return matchedAt; }

    @Transient
    private LocalDateTime lastMessageAt;

    public LocalDateTime getLastMessageAt() { return lastMessageAt != null ? lastMessageAt : matchedAt; }
    public void setLastMessageAt(LocalDateTime lastMessageAt) { this.lastMessageAt = lastMessageAt; }
}
