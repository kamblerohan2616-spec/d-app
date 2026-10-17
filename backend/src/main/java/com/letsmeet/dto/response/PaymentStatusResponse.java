package com.letsmeet.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class PaymentStatusResponse {

    private String referenceId;
    private Long paymentId;
    private Long userId;
    private Long planId;
    private String planName;
    private BigDecimal amount;
    private String currency = "INR";
    private String status;
    private String customerReference;
    private String transactionId;
    private boolean isMembershipActive;
    private String upiId = "kamblerohan2616-3@okaxis";
    private String recipientName = "Rohan Kamble";
    private LocalDateTime createdAt;
    private LocalDateTime completedAt;

    public PaymentStatusResponse() {}

    public String getReferenceId() { return referenceId; }
    public void setReferenceId(String referenceId) { this.referenceId = referenceId; }

    public Long getPaymentId() { return paymentId; }
    public void setPaymentId(Long paymentId) { this.paymentId = paymentId; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public Long getPlanId() { return planId; }
    public void setPlanId(Long planId) { this.planId = planId; }

    public String getPlanName() { return planName; }
    public void setPlanName(String planName) { this.planName = planName; }

    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }

    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getCustomerReference() { return customerReference; }
    public void setCustomerReference(String customerReference) { this.customerReference = customerReference; }

    public String getTransactionId() { return transactionId; }
    public void setTransactionId(String transactionId) { this.transactionId = transactionId; }

    public boolean isMembershipActive() { return isMembershipActive; }
    public void setMembershipActive(boolean isMembershipActive) { this.isMembershipActive = isMembershipActive; }

    public String getUpiId() { return upiId; }
    public void setUpiId(String upiId) { this.upiId = upiId; }

    public String getRecipientName() { return recipientName; }
    public void setRecipientName(String recipientName) { this.recipientName = recipientName; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getCompletedAt() { return completedAt; }
    public void setCompletedAt(LocalDateTime completedAt) { this.completedAt = completedAt; }
}
