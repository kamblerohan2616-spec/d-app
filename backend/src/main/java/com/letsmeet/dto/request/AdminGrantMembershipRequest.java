package com.letsmeet.dto.request;

import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;

public class AdminGrantMembershipRequest {

    private Long planId;

    @Positive(message = "Duration days must be greater than 0")
    private Integer durationDays = 30;

    private String reason;

    private BigDecimal amount;

    private String paymentMethod;

    private String paymentReference;

    private Boolean recordOfflinePayment;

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

    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }

    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }

    public String getPaymentReference() { return paymentReference; }
    public void setPaymentReference(String paymentReference) { this.paymentReference = paymentReference; }

    public Boolean getRecordOfflinePayment() { return recordOfflinePayment; }
    public void setRecordOfflinePayment(Boolean recordOfflinePayment) { this.recordOfflinePayment = recordOfflinePayment; }
}
