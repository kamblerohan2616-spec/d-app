package com.letsmeet.dto.response;

import java.time.LocalDateTime;

public class MatchmakerRecommendationResponse {
    private Long id;
    private Long userId;
    private Long candidateId;
    private String candidateName;
    private String candidateCity;
    private int candidateAge;
    private String candidateOccupation;
    private String candidatePhotoUrl;
    private Integer compatibilityScore;
    private String reason;
    private String matchmakerNote;
    private String status;
    private LocalDateTime createdAt;

    public MatchmakerRecommendationResponse() {}
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public Long getCandidateId() { return candidateId; }
    public void setCandidateId(Long candidateId) { this.candidateId = candidateId; }
    public String getCandidateName() { return candidateName; }
    public void setCandidateName(String candidateName) { this.candidateName = candidateName; }
    public String getCandidateCity() { return candidateCity; }
    public void setCandidateCity(String candidateCity) { this.candidateCity = candidateCity; }
    public int getCandidateAge() { return candidateAge; }
    public void setCandidateAge(int candidateAge) { this.candidateAge = candidateAge; }
    public String getCandidateOccupation() { return candidateOccupation; }
    public void setCandidateOccupation(String candidateOccupation) { this.candidateOccupation = candidateOccupation; }
    public String getCandidatePhotoUrl() { return candidatePhotoUrl; }
    public void setCandidatePhotoUrl(String candidatePhotoUrl) { this.candidatePhotoUrl = candidatePhotoUrl; }
    public Integer getCompatibilityScore() { return compatibilityScore; }
    public void setCompatibilityScore(Integer compatibilityScore) { this.compatibilityScore = compatibilityScore; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
    public String getMatchmakerNote() { return matchmakerNote; }
    public void setMatchmakerNote(String matchmakerNote) { this.matchmakerNote = matchmakerNote; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
