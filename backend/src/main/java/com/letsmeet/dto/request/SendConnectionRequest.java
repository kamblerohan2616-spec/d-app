package com.letsmeet.dto.request;

public class SendConnectionRequest {
    private Long targetUserId;
    private Long userId;
    private String note;

    public SendConnectionRequest() {}

    public SendConnectionRequest(Long targetUserId, String note) {
        this.targetUserId = targetUserId;
        this.note = note;
    }

    public Long getEffectiveTargetUserId() {
        return targetUserId != null ? targetUserId : userId;
    }

    public Long getTargetUserId() {
        return targetUserId;
    }

    public void setTargetUserId(Long targetUserId) {
        this.targetUserId = targetUserId;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getNote() {
        return note;
    }

    public void setNote(String note) {
        this.note = note;
    }
}
