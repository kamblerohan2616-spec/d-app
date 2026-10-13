package com.letsmeet.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "daily_introductions",
    uniqueConstraints = {
        @UniqueConstraint(name = "uk_user_candidate_date", columnNames = {"user_id", "candidate_user_id", "recommendation_date"})
    },
    indexes = {
        @Index(name = "idx_daily_user_date", columnList = "user_id, recommendation_date"),
        @Index(name = "idx_daily_candidate", columnList = "candidate_user_id")
    }
)
public class DailyIntroduction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "candidate_user_id", nullable = false)
    private Long candidateUserId;

    @Column(name = "recommendation_date", nullable = false)
    private LocalDate recommendationDate;

    @Column(name = "compatibility_score")
    private Integer compatibilityScore;

    @Column(name = "compatibility_label", length = 64)
    private String compatibilityLabel;

    @Column(name = "why_connect", length = 1000)
    private String whyConnect;

    @Column(name = "distance_km")
    private Integer distanceKm;

    @Column(name = "relationship_intentions")
    private Integer relationshipIntentions;

    @Column(name = "core_values_family")
    private Integer coreValuesFamily;

    @Column(name = "lifestyle_pillar")
    private Integer lifestylePillar;

    @Column(name = "interests_score")
    private Integer interestsScore;

    @Column(name = "proximity_score")
    private Integer proximityScore;

    @Column(name = "rank_order", nullable = false)
    private int rankOrder;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public DailyIntroduction() {}

    public DailyIntroduction(Long userId, Long candidateUserId, LocalDate recommendationDate,
                             Integer compatibilityScore, String compatibilityLabel, String whyConnect,
                             Integer distanceKm, int rankOrder) {
        this.userId = userId;
        this.candidateUserId = candidateUserId;
        this.recommendationDate = recommendationDate;
        this.compatibilityScore = compatibilityScore;
        this.compatibilityLabel = compatibilityLabel;
        this.whyConnect = whyConnect;
        this.distanceKm = distanceKm;
        this.rankOrder = rankOrder;
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public Long getCandidateUserId() {
        return candidateUserId;
    }

    public void setCandidateUserId(Long candidateUserId) {
        this.candidateUserId = candidateUserId;
    }

    public LocalDate getRecommendationDate() {
        return recommendationDate;
    }

    public void setRecommendationDate(LocalDate recommendationDate) {
        this.recommendationDate = recommendationDate;
    }

    public Integer getCompatibilityScore() {
        return compatibilityScore;
    }

    public void setCompatibilityScore(Integer compatibilityScore) {
        this.compatibilityScore = compatibilityScore;
    }

    public String getCompatibilityLabel() {
        return compatibilityLabel;
    }

    public void setCompatibilityLabel(String compatibilityLabel) {
        this.compatibilityLabel = compatibilityLabel;
    }

    public String getWhyConnect() {
        return whyConnect;
    }

    public void setWhyConnect(String whyConnect) {
        this.whyConnect = whyConnect;
    }

    public Integer getDistanceKm() {
        return distanceKm;
    }

    public void setDistanceKm(Integer distanceKm) {
        this.distanceKm = distanceKm;
    }

    public int getRankOrder() {
        return rankOrder;
    }

    public void setRankOrder(int rankOrder) {
        this.rankOrder = rankOrder;
    }

    public Integer getRelationshipIntentions() { return relationshipIntentions; }
    public void setRelationshipIntentions(Integer score) { this.relationshipIntentions = score; }

    public Integer getCoreValuesFamily() { return coreValuesFamily; }
    public void setCoreValuesFamily(Integer score) { this.coreValuesFamily = score; }

    public Integer getLifestylePillar() { return lifestylePillar; }
    public void setLifestylePillar(Integer score) { this.lifestylePillar = score; }

    public Integer getInterestsScore() { return interestsScore; }
    public void setInterestsScore(Integer score) { this.interestsScore = score; }

    public Integer getProximityScore() { return proximityScore; }
    public void setProximityScore(Integer score) { this.proximityScore = score; }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}