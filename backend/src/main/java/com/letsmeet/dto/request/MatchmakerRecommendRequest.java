package com.letsmeet.dto.request;

import jakarta.validation.constraints.NotNull;

public class MatchmakerRecommendRequest {
    @NotNull
    private Long userId;

    @NotNull
    private Long candidateId;

    private String reason;
    private String matchmakerNote;
    private String privateNote;

    public MatchmakerRecommendRequest() {}
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public Long getCandidateId() { return candidateId; }
    public void setCandidateId(Long candidateId) { this.candidateId = candidateId; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
    public String getMatchmakerNote() { return matchmakerNote; }
    public void setMatchmakerNote(String matchmakerNote) { this.matchmakerNote = matchmakerNote; }
    public String getPrivateNote() { return privateNote; }
    public void setPrivateNote(String privateNote) { this.privateNote = privateNote; }
}
