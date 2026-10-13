package com.letsmeet.dto.request;

import jakarta.validation.constraints.NotNull;

public class SubscribeRequest {

    @NotNull(message = "Plan ID is required")
    private Long planId;

    private String billingCycle = "MONTHLY"; // MONTHLY or ANNUAL

    public SubscribeRequest() {}

    public SubscribeRequest(Long planId, String billingCycle) {
        this.planId = planId;
        this.billingCycle = billingCycle != null ? billingCycle : "MONTHLY";
    }

    public Long getPlanId() { return planId; }
    public void setPlanId(Long planId) { this.planId = planId; }

    public String getBillingCycle() { return billingCycle; }
    public void setBillingCycle(String billingCycle) { this.billingCycle = billingCycle; }
}
