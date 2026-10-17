package com.letsmeet.dto.response;

import java.time.LocalDateTime;

public class MembershipStatusResponse {
    private String plan;
    private String planName;
    private String status;
    private boolean isPremium;
    private LocalDateTime currentPeriodEnd;

    public MembershipStatusResponse() {}

    public MembershipStatusResponse(String plan, String planName, String status, boolean isPremium, LocalDateTime currentPeriodEnd) {
        this.plan = plan;
        this.planName = planName;
        this.status = status;
        this.isPremium = isPremium;
        this.currentPeriodEnd = currentPeriodEnd;
    }

    public String getPlan() {
        return plan;
    }

    public void setPlan(String plan) {
        this.plan = plan;
    }

    public String getPlanName() {
        return planName;
    }

    public void setPlanName(String planName) {
        this.planName = planName;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public boolean isPremium() {
        return isPremium;
    }

    public void setPremium(boolean premium) {
        isPremium = premium;
    }

    public LocalDateTime getCurrentPeriodEnd() {
        return currentPeriodEnd;
    }

    public void setCurrentPeriodEnd(LocalDateTime currentPeriodEnd) {
        this.currentPeriodEnd = currentPeriodEnd;
    }
}
