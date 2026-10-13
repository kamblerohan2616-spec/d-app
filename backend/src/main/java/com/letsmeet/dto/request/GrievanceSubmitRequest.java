package com.letsmeet.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class GrievanceSubmitRequest {

    @NotBlank(message = "Complainant name is required")
    @Size(min = 2, max = 100, message = "Name must be between 2 and 100 characters")
    private String complainantName;

    @NotBlank(message = "Email is required")
    @Email(message = "A valid email address is required for official acknowledgment")
    private String complainantEmail;

    private String complainantPhone;

    @NotBlank(message = "Complaint category is required")
    private String category;

    @NotBlank(message = "Subject is required")
    @Size(min = 5, max = 255, message = "Subject must be between 5 and 255 characters")
    private String subject;

    @NotBlank(message = "Detailed description of the incident is required")
    @Size(min = 20, max = 10000, message = "Description must be comprehensive (at least 20 characters)")
    private String description;

    private Long reportedUserId;

    public GrievanceSubmitRequest() {}

    public String getComplainantName() { return complainantName; }
    public void setComplainantName(String complainantName) { this.complainantName = complainantName; }

    public String getComplainantEmail() { return complainantEmail; }
    public void setComplainantEmail(String complainantEmail) { this.complainantEmail = complainantEmail; }

    public String getComplainantPhone() { return complainantPhone; }
    public void setComplainantPhone(String complainantPhone) { this.complainantPhone = complainantPhone; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Long getReportedUserId() { return reportedUserId; }
    public void setReportedUserId(Long reportedUserId) { this.reportedUserId = reportedUserId; }
}
