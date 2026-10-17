package com.letsmeet.dto.response;

public class ConnectionResponse {
    private Long connectionId;
    private Long senderId;
    private Long targetUserId;
    private boolean isMatch;
    private MatchResponse matchDetails;
    private ConnectionUsageResponse usage;

    public ConnectionResponse() {}

    public Long getConnectionId() {
        return connectionId;
    }

    public void setConnectionId(Long connectionId) {
        this.connectionId = connectionId;
    }

    public Long getSenderId() {
        return senderId;
    }

    public void setSenderId(Long senderId) {
        this.senderId = senderId;
    }

    public Long getTargetUserId() {
        return targetUserId;
    }

    public void setTargetUserId(Long targetUserId) {
        this.targetUserId = targetUserId;
    }

    public boolean isMatch() {
        return isMatch;
    }

    public void setMatch(boolean match) {
        isMatch = match;
    }

    public MatchResponse getMatchDetails() {
        return matchDetails;
    }

    public void setMatchDetails(MatchResponse matchDetails) {
        this.matchDetails = matchDetails;
    }

    public ConnectionUsageResponse getUsage() {
        return usage;
    }

    public void setUsage(ConnectionUsageResponse usage) {
        this.usage = usage;
    }
}
