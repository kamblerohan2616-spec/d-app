package com.letsmeet.dto.request;

public class VerifyPaymentRequest {

    private String provider = "RAZORPAY";
    private String providerOrderId;
    private String providerPaymentId;
    private String providerSignature;
    private String customerReference;

    public VerifyPaymentRequest() {}

    public VerifyPaymentRequest(String providerOrderId, String providerPaymentId, String providerSignature) {
        this.providerOrderId = providerOrderId;
        this.providerPaymentId = providerPaymentId;
        this.providerSignature = providerSignature;
    }

    public String getProvider() { return provider; }
    public void setProvider(String provider) { this.provider = provider; }

    public String getProviderOrderId() { return providerOrderId; }
    public void setProviderOrderId(String providerOrderId) { this.providerOrderId = providerOrderId; }

    public String getProviderPaymentId() { return providerPaymentId; }
    public void setProviderPaymentId(String providerPaymentId) { this.providerPaymentId = providerPaymentId; }

    public String getProviderSignature() { return providerSignature; }
    public void setProviderSignature(String providerSignature) { this.providerSignature = providerSignature; }

    public String getCustomerReference() { return customerReference; }
    public void setCustomerReference(String customerReference) { this.customerReference = customerReference; }
}
