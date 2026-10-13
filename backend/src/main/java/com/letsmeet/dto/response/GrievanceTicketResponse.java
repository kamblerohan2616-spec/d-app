package com.letsmeet.dto.response;

import java.time.LocalDateTime;

public class GrievanceTicketResponse {

    private String ticketNumber;
    private String complainantName;
    private String complainantEmail;
    private String category;
    private String subject;
    private String description;
    private String status;
    private LocalDateTime acknowledgedAt;
    private LocalDateTime resolvedAt;
    private String resolutionSummary;
    private LocalDateTime createdAt;
    private String statutorySlaMessage;

    public GrievanceTicketResponse() {}

    public GrievanceTicketResponse(String ticketNumber, String complainantName, String complainantEmail,
                                   String category, String subject, String description, String status,
                                   LocalDateTime acknowledgedAt, LocalDateTime resolvedAt,
                                   String resolutionSummary, LocalDateTime createdAt) {
        this.ticketNumber = ticketNumber;
        this.complainantName = complainantName;
        this.complainantEmail = complainantEmail;
        this.category = category;
        this.subject = subject;
        this.description = description;
        this.status = status;
        this.acknowledgedAt = acknowledgedAt;
        this.resolvedAt = resolvedAt;
        this.resolutionSummary = resolutionSummary;
        this.createdAt = createdAt;
        this.statutorySlaMessage = "Rule 3(2) IT Rules 2021: Grievance acknowledged within 24 hours and addressed within 15 days.";
    }

    public String getTicketNumber() { return ticketNumber; }
    public void setTicketNumber(String ticketNumber) { this.ticketNumber = ticketNumber; }

    public String getComplainantName() { return complainantName; }
    public void setComplainantName(String complainantName) { this.complainantName = complainantName; }

    public String getComplainantEmail() { return complainantEmail; }
    public void setComplainantEmail(String complainantEmail) { this.complainantEmail = complainantEmail; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDateTime getAcknowledgedAt() { return acknowledgedAt; }
    public void setAcknowledgedAt(LocalDateTime acknowledgedAt) { this.acknowledgedAt = acknowledgedAt; }

    public LocalDateTime getResolvedAt() { return resolvedAt; }
    public void setResolvedAt(LocalDateTime resolvedAt) { this.resolvedAt = resolvedAt; }

    public String getResolutionSummary() { return resolutionSummary; }
    public void setResolutionSummary(String resolutionSummary) { this.resolutionSummary = resolutionSummary; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public String getStatutorySlaMessage() { return statutorySlaMessage; }
    public void setStatutorySlaMessage(String statutorySlaMessage) { this.statutorySlaMessage = statutorySlaMessage; }
}
