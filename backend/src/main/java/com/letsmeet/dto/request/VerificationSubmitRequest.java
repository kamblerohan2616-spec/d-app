package com.letsmeet.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class VerificationSubmitRequest {

    @NotBlank(message = "Document type is required")
    @Size(max = 50, message = "ID type must not exceed 50 characters")
    private String idType; // PASSPORT, DRIVERS_LICENSE, NATIONAL_ID

    @NotBlank(message = "Document identification hash/reference is required")
    @Size(max = 255, message = "Document hash must not exceed 255 characters")
    private String idHash;

    @Size(max = 500, message = "Selfie URL must not exceed 500 characters")
    private String selfieUrl;

    public VerificationSubmitRequest() {}

    public VerificationSubmitRequest(String idType, String idHash) {
        this.idType = idType;
        this.idHash = idHash;
    }

    public String getIdType() { return idType; }
    public void setIdType(String idType) { this.idType = idType; }
    public String getVerificationType() { return idType; }
    public void setVerificationType(String type) { this.idType = type; }
    public String getDocumentType() { return idType; }
    public void setDocumentType(String type) { this.idType = type; }

    public String getIdHash() { return idHash; }
    public void setIdHash(String idHash) { this.idHash = idHash; }
    public String getDocumentUrl() { return idHash; }
    public void setDocumentUrl(String url) { this.idHash = url; }
    public String getDocumentNumber() { return idHash; }
    public void setDocumentNumber(String number) { this.idHash = number; }

    public String getSelfieUrl() { return selfieUrl; }
    public void setSelfieUrl(String selfieUrl) { this.selfieUrl = selfieUrl; }
}
