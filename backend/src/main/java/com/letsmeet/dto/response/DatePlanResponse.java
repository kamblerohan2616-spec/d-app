package com.letsmeet.dto.response;

import com.letsmeet.entity.DatePlan;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class DatePlanResponse {
    private Long id;
    private Long matchId;
    private Long proposerId;
    private Long recipientId;
    private LocalDate proposedDate;
    private String proposedTime;
    private String location;
    private String dateType;
    private String notes;
    private String status;
    private String counterSuggestion;
    private String myFeedback;
    private String myPrivateNotes;
    private boolean hasFeedback;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public DatePlanResponse() {}

    public static DatePlanResponse fromEntity(DatePlan d, Long currentUserId) {
        if (d == null) return null;
        DatePlanResponse res = new DatePlanResponse();
        res.setId(d.getId());
        res.setMatchId(d.getMatchId());
        res.setProposerId(d.getProposerId());
        res.setRecipientId(d.getRecipientId());
        res.setProposedDate(d.getProposedDate());
        res.setProposedTime(d.getProposedTime());
        res.setLocation(d.getLocation());
        res.setDateType(d.getDateType());
        res.setNotes(d.getNotes());
        res.setStatus(d.getStatus());
        res.setCounterSuggestion(d.getCounterSuggestion());
        res.setCreatedAt(d.getCreatedAt());
        res.setUpdatedAt(d.getUpdatedAt());

        // Private feedback isolation: only the caller sees their own private review
        if (currentUserId != null) {
            if (currentUserId.equals(d.getProposerId())) {
                res.setMyFeedback(d.getProposerFeedback());
                res.setMyPrivateNotes(d.getProposerNotes());
                res.setHasFeedback(d.getProposerFeedback() != null);
            } else if (currentUserId.equals(d.getRecipientId())) {
                res.setMyFeedback(d.getRecipientFeedback());
                res.setMyPrivateNotes(d.getRecipientNotes());
                res.setHasFeedback(d.getRecipientFeedback() != null);
            }
        }
        return res;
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

    public String getMyFeedback() { return myFeedback; }
    public void setMyFeedback(String myFeedback) { this.myFeedback = myFeedback; }

    public String getMyPrivateNotes() { return myPrivateNotes; }
    public void setMyPrivateNotes(String myPrivateNotes) { this.myPrivateNotes = myPrivateNotes; }

    public boolean isHasFeedback() { return hasFeedback; }
    public void setHasFeedback(boolean hasFeedback) { this.hasFeedback = hasFeedback; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}