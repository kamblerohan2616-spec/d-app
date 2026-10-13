package com.letsmeet.dto.request;

import jakarta.validation.constraints.NotBlank;
import java.math.BigDecimal;

public class RefundBookingRequest {

    @NotBlank(message = "Refund reason is required")
    private String reason;

    private BigDecimal amount;

    public RefundBookingRequest() {}

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }
}
