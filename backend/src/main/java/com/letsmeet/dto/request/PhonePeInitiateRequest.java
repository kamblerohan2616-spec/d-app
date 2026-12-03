package com.letsmeet.dto.request;

import java.math.BigDecimal;

public class PhonePeInitiateRequest {
    private Long planId;
    private String planCode;
    private String billingCycle;
    private BigDecimal amount;

    public PhonePeInitiateRequest() {}

    public PhonePeInitiateRequest(Long planId, String planCode, String billingCycle) {
        this.planId = planId;
        this.planCode = planCode;
        this.billingCycle = billingCycle;
    }

    public PhonePeInitiateRequest(Long planId, String planCode, String billingCycle, BigDecimal amount) {
        this.planId = planId;
        this.planCode = planCode;
        this.billingCycle = billingCycle;
        this.amount = amount;
    }

    public Long getPlanId() {
        return planId;
    }

    public void setPlanId(Long planId) {
        this.planId = planId;
    }

    public String getPlanCode() {
        return planCode;
    }

    public void setPlanCode(String planCode) {
        this.planCode = planCode;
    }

    public String getBillingCycle() {
        return billingCycle;
    }

    public void setBillingCycle(String billingCycle) {
        this.billingCycle = billingCycle;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }
}
