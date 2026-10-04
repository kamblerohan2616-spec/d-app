package com.amoria.dto.request;

import jakarta.validation.constraints.NotBlank;

public class VerificationSubmitRequest {

    @NotBlank(message = "Document type is required")
    private String idType; // PASSPORT, DRIVERS_LICENSE, NATIONAL_ID

    @NotBlank(message = "Document identification hash/number is required")
    private String idHash;

    private Double selfieLivenessScore = 0.98;

    public VerificationSubmitRequest() {}

    public String getIdType() { return idType; }
    public void setIdType(String idType) { this.idType = idType; }
    public String getVerificationType() { return idType; }
    public void setVerificationType(String type) { this.idType = type; }

    public String getIdHash() { return idHash; }
    public void setIdHash(String idHash) { this.idHash = idHash; }
    public String getDocumentUrl() { return idHash; }
    public void setDocumentUrl(String url) { this.idHash = url; }

    public Double getSelfieLivenessScore() { return selfieLivenessScore; }
    public void setSelfieLivenessScore(Double selfieLivenessScore) { this.selfieLivenessScore = selfieLivenessScore; }
}
