package com.letsmeet.dto.request;

public class SubscribeRequest {

    private Long planId;
    private String planCode;
    private String billingCycle = "MONTHLY"; // MONTHLY or ANNUAL

    public SubscribeRequest() {}

    public SubscribeRequest(Long planId, String billingCycle) {
        this.planId = planId;
        this.billingCycle = billingCycle != null ? billingCycle : "MONTHLY";
    }

    public SubscribeRequest(String planCode, String billingCycle) {
        this.planCode = planCode;
        this.billingCycle = billingCycle != null ? billingCycle : "MONTHLY";
    }

    public Long getPlanId() { return planId; }
    public void setPlanId(Long planId) { this.planId = planId; }

    public String getPlanCode() { return planCode; }
    public void setPlanCode(String planCode) { this.planCode = planCode; }

    public String getBillingCycle() { return billingCycle; }
    public void setBillingCycle(String billingCycle) { this.billingCycle = billingCycle; }
}
