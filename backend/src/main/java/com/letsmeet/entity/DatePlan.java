package com.letsmeet.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "date_plans", indexes = {
        @Index(name = "idx_dates_match_id", columnList = "match_id"),
        @Index(name = "idx_dates_proposer_id", columnList = "proposer_id"),
        @Index(name = "idx_dates_recipient_id", columnList = "recipient_id")
})
public class DatePlan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "match_id", nullable = false)
    private Long matchId;

    @Column(name = "proposer_id", nullable = false)
    private Long proposerId;

    @Column(name = "recipient_id", nullable = false)
    private Long recipientId;

    @Column(name = "proposed_date", nullable = false)
    private LocalDate proposedDate;

    @Column(name = "proposed_time", length = 30)
    private String proposedTime;

    @Column(nullable = false, length = 255)
    private String location;

    @Column(name = "date_type", length = 50)
    private String dateType = "COFFEE"; // COFFEE, DINNER, WALK, DRINKS, MUSEUM, ACTIVITY

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(nullable = false, length = 30)
    private String status = "PENDING"; // PENDING, ACCEPTED, DECLINED, CANCELLED, COMPLETED

    @Column(name = "counter_suggestion", columnDefinition = "TEXT")
    private String counterSuggestion;

    @Column(name = "proposer_feedback", length = 50)
    private String proposerFeedback; // WOULD_MEET_AGAIN, GOOD_CONNECTION, NOT_A_MATCH, SAFETY_CONCERN

    @Column(name = "proposer_notes", columnDefinition = "TEXT")
    private String proposerNotes;

    @Column(name = "recipient_feedback", length = 50)
    private String recipientFeedback;

    @Column(name = "recipient_notes", columnDefinition = "TEXT")
    private String recipientNotes;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public DatePlan() {}

    public DatePlan(Long matchId, Long proposerId, Long recipientId, LocalDate proposedDate, String proposedTime, String location, String dateType, String notes) {
        this.matchId = matchId;
        this.proposerId = proposerId;
        this.recipientId = recipientId;
        this.proposedDate = proposedDate;
        this.proposedTime = proposedTime;
        this.location = location;
        this.dateType = dateType != null ? dateType : "COFFEE";
        this.notes = notes;
        this.status = "PENDING";
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getMatchId() { return matchId; }
    public void setMatchId(Long matchId) { this.matchId = matchId; }

    public Long getProposerId() { return proposerId; }
    public void setProposerId(Long proposerId) { this.proposerId = proposerId; }

    public Long getRecipientId() { return recipientId; }
    public void setRecipientId(Long recipientId) { this.recipientId = recipientId; }

    public LocalDate getProposedDate() { return proposedDate; }
    public void setProposedDate(LocalDate proposedDate) { this.proposedDate = proposedDate; }

    public String getProposedTime() { return proposedTime; }
    public void setProposedTime(String proposedTime) { this.proposedTime = proposedTime; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public String getDateType() { return dateType; }
    public void setDateType(String dateType) { this.dateType = dateType; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getCounterSuggestion() { return counterSuggestion; }
    public void setCounterSuggestion(String counterSuggestion) { this.counterSuggestion = counterSuggestion; }

    public String getProposerFeedback() { return proposerFeedback; }
    public void setProposerFeedback(String proposerFeedback) { this.proposerFeedback = proposerFeedback; }

    public String getProposerNotes() { return proposerNotes; }
    public void setProposerNotes(String proposerNotes) { this.proposerNotes = proposerNotes; }

    public String getRecipientFeedback() { return recipientFeedback; }
    public void setRecipientFeedback(String recipientFeedback) { this.recipientFeedback = recipientFeedback; }

    public String getRecipientNotes() { return recipientNotes; }
    public void setRecipientNotes(String recipientNotes) { this.recipientNotes = recipientNotes; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}