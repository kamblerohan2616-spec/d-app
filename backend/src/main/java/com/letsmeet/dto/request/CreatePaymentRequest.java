package com.letsmeet.dto.request;

import java.math.BigDecimal;

public class CreatePaymentRequest {

    private Long planId;
    private BigDecimal amount;
    private String paymentMethod = "UPI_QR";
    private String upiId = "kamblerohan2616-3@okaxis";
    private String recipientName = "Rohan Kamble";
    private String customerReference;

    public CreatePaymentRequest() {}

    public Long getPlanId() { return planId; }
    public void setPlanId(Long planId) { this.planId = planId; }

    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }

    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }

    public String getUpiId() { return upiId; }
    public void setUpiId(String upiId) { this.upiId = upiId; }

    public String getRecipientName() { return recipientName; }
    public void setRecipientName(String recipientName) { this.recipientName = recipientName; }

    public String getCustomerReference() { return customerReference; }
    public void setCustomerReference(String customerReference) { this.customerReference = customerReference; }
}
