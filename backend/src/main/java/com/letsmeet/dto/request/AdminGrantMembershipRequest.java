package com.letsmeet.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public class AdminGrantMembershipRequest {

    @NotNull(message = "Plan ID is required")
    private Long planId;

    @Positive(message = "Duration days must be greater than 0")
    private Integer durationDays = 30;

    private String reason;

    public AdminGrantMembershipRequest() {}

    public AdminGrantMembershipRequest(Long planId, Integer durationDays, String reason) {
        this.planId = planId;
        this.durationDays = durationDays;
        this.reason = reason;
    }

    public Long getPlanId() { return planId; }
    public void setPlanId(Long planId) { this.planId = planId; }

    public Integer getDurationDays() { return durationDays; }
    public void setDurationDays(Integer durationDays) { this.durationDays = durationDays; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
}
