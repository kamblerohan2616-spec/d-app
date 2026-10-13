package com.letsmeet.dto.response;

import java.time.LocalDateTime;

public class PrivacyRequestResponse {

    private String requestNumber;
    private String email;
    private String requestType;
    private String status;
    private String details;
    private LocalDateTime processedAt;
    private String resolutionNotes;
    private LocalDateTime createdAt;

    public PrivacyRequestResponse() {}

    public PrivacyRequestResponse(String requestNumber, String email, String requestType,
                                  String status, String details, LocalDateTime processedAt,
                                  String resolutionNotes, LocalDateTime createdAt) {
        this.requestNumber = requestNumber;
        this.email = email;
        this.requestType = requestType;
        this.status = status;
        this.details = details;
        this.processedAt = processedAt;
        this.resolutionNotes = resolutionNotes;
        this.createdAt = createdAt;
    }

    public String getRequestNumber() { return requestNumber; }
    public void setRequestNumber(String requestNumber) { this.requestNumber = requestNumber; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getRequestType() { return requestType; }
    public void setRequestType(String requestType) { this.requestType = requestType; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getDetails() { return details; }
    public void setDetails(String details) { this.details = details; }

    public LocalDateTime getProcessedAt() { return processedAt; }
    public void setProcessedAt(LocalDateTime processedAt) { this.processedAt = processedAt; }

    public String getResolutionNotes() { return resolutionNotes; }
    public void setResolutionNotes(String resolutionNotes) { this.resolutionNotes = resolutionNotes; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
