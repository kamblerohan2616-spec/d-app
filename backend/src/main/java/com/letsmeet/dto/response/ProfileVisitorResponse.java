package com.letsmeet.dto.response;

import java.time.LocalDateTime;

public class ProfileVisitorResponse {
    private Long visitorId;
    private UserProfileResponse profile;
    private LocalDateTime visitedAt;
    private int visitCount;

    public ProfileVisitorResponse() {}

    public ProfileVisitorResponse(Long visitorId, UserProfileResponse profile, LocalDateTime visitedAt, int visitCount) {
        this.visitorId = visitorId;
        this.profile = profile;
        this.visitedAt = visitedAt;
        this.visitCount = visitCount;
    }

    public Long getVisitorId() { return visitorId; }
    public void setVisitorId(Long visitorId) { this.visitorId = visitorId; }

    public UserProfileResponse getProfile() { return profile; }
    public void setProfile(UserProfileResponse profile) { this.profile = profile; }

    public LocalDateTime getVisitedAt() { return visitedAt; }
    public void setVisitedAt(LocalDateTime visitedAt) { this.visitedAt = visitedAt; }

    public int getVisitCount() { return visitCount; }
    public void setVisitCount(int visitCount) { this.visitCount = visitCount; }
}