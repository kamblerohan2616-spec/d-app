package com.letsmeet.dto.response;

import java.time.LocalDateTime;

public class MatchmakerRequestResponse {
    private Long id;
    private Long userId;
    private String userName;
    private Long matchmakerId;
    private String matchmakerName;
    private String status;
    private String preferencesSummary;
    private String notes;
    private LocalDateTime createdAt;

    public MatchmakerRequestResponse() {}
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }
    public Long getMatchmakerId() { return matchmakerId; }
    public void setMatchmakerId(Long matchmakerId) { this.matchmakerId = matchmakerId; }
    public String getMatchmakerName() { return matchmakerName; }
    public void setMatchmakerName(String matchmakerName) { this.matchmakerName = matchmakerName; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getPreferencesSummary() { return preferencesSummary; }
    public void setPreferencesSummary(String preferencesSummary) { this.preferencesSummary = preferencesSummary; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
