package com.letsmeet.dto.response;

import java.time.LocalDateTime;

public class MatchResponse {
    private Long matchId;
    private Long userId;
    private String name;
    private int age;
    private String profession;
    private String photoUrl;
    private Integer compatibilityScore;
    private String compatibilityTier;
    private boolean verified;
    private String matchedAt;
    private String lastMessage;
    private String lastMessageTime;
    private long unreadCount;

    public MatchResponse() {}

    public Long getMatchId() { return matchId; }
    public void setMatchId(Long matchId) { this.matchId = matchId; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public int getAge() { return age; }
    public void setAge(int age) { this.age = age; }

    public String getProfession() { return profession; }
    public void setProfession(String profession) { this.profession = profession; }

    public String getPhotoUrl() { return photoUrl; }
    public void setPhotoUrl(String photoUrl) { this.photoUrl = photoUrl; }

    public Integer getCompatibilityScore() { return compatibilityScore; }
    public void setCompatibilityScore(Integer compatibilityScore) { this.compatibilityScore = compatibilityScore; }

    public String getCompatibilityTier() { return compatibilityTier; }
    public void setCompatibilityTier(String compatibilityTier) { this.compatibilityTier = compatibilityTier; }

    public boolean isVerified() { return verified; }
    public void setVerified(boolean verified) { this.verified = verified; }

    public String getMatchedAt() { return matchedAt; }
    public void setMatchedAt(String matchedAt) { this.matchedAt = matchedAt; }

    public String getLastMessage() { return lastMessage; }
    public void setLastMessage(String lastMessage) { this.lastMessage = lastMessage; }

    public String getLastMessageTime() { return lastMessageTime; }
    public void setLastMessageTime(String lastMessageTime) { this.lastMessageTime = lastMessageTime; }

    public long getUnreadCount() { return unreadCount; }
    public void setUnreadCount(long unreadCount) { this.unreadCount = unreadCount; }
}
