package com.letsmeet.dto.response;

import java.math.BigDecimal;

public class PhonePeInitiateResponse {
    private String merchantOrderId;
    private String orderId;
    private String redirectUrl;
    private BigDecimal amount;
    private String currency;
    private String state;

    public PhonePeInitiateResponse() {}

    public PhonePeInitiateResponse(String merchantOrderId, String orderId, String redirectUrl, BigDecimal amount, String currency, String state) {
        this.merchantOrderId = merchantOrderId;
        this.orderId = orderId;
        this.redirectUrl = redirectUrl;
        this.amount = amount;
        this.currency = currency;
        this.state = state;
    }

    public String getMerchantOrderId() {
        return merchantOrderId;
    }

    public void setMerchantOrderId(String merchantOrderId) {
        this.merchantOrderId = merchantOrderId;
    }

    public String getOrderId() {
        return orderId;
    }

    public void setOrderId(String orderId) {
        this.orderId = orderId;
    }

    public String getRedirectUrl() {
        return redirectUrl;
    }

    public void setRedirectUrl(String redirectUrl) {
        this.redirectUrl = redirectUrl;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }

    public String getState() {
        return state;
    }

    public void setState(String state) {
        this.state = state;
    }
}

