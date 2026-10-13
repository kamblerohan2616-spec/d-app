package com.letsmeet.dto.response;

import java.time.LocalDateTime;

public class SafetyBlockedUserResponse {
    private Long blockId;
    private Long blockedUserId;
    private String blockedUserName;
    private String blockedUserPhoto;
    private String reason;
    private LocalDateTime createdAt;

    public SafetyBlockedUserResponse() {}

    public SafetyBlockedUserResponse(Long blockId, Long blockedUserId, String blockedUserName, String blockedUserPhoto, String reason, LocalDateTime createdAt) {
        this.blockId = blockId;
        this.blockedUserId = blockedUserId;
        this.blockedUserName = blockedUserName;
        this.blockedUserPhoto = blockedUserPhoto;
        this.reason = reason;
        this.createdAt = createdAt;
    }

    public Long getBlockId() { return blockId; }
    public void setBlockId(Long blockId) { this.blockId = blockId; }

    public Long getBlockedUserId() { return blockedUserId; }
    public void setBlockedUserId(Long blockedUserId) { this.blockedUserId = blockedUserId; }

    public String getBlockedUserName() { return blockedUserName; }
    public void setBlockedUserName(String blockedUserName) { this.blockedUserName = blockedUserName; }

    public String getBlockedUserPhoto() { return blockedUserPhoto; }
    public void setBlockedUserPhoto(String blockedUserPhoto) { this.blockedUserPhoto = blockedUserPhoto; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
