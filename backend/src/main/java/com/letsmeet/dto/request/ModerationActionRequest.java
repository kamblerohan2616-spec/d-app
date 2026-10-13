package com.letsmeet.dto.request;

import com.letsmeet.entity.enums.ModerationAction;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class ModerationActionRequest {
    @NotBlank
    private String targetType;

    @NotNull
    private Long targetId;

    @NotNull
    private ModerationAction action;

    private String reason;

    public ModerationActionRequest() {}
    public String getTargetType() { return targetType; }
    public void setTargetType(String targetType) { this.targetType = targetType; }
    public Long getTargetId() { return targetId; }
    public void setTargetId(Long targetId) { this.targetId = targetId; }
    public ModerationAction getAction() { return action; }
    public void setAction(ModerationAction action) { this.action = action; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
}
