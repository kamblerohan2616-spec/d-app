package com.letsmeet.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class PrivacyRequestSubmitDto {

    @NotBlank(message = "Email is required")
    @Email(message = "Valid email is required")
    private String email;

    @NotBlank(message = "Request type is required (ACCESS, CORRECTION, ERASURE, WITHDRAW_CONSENT)")
    private String requestType;

    @Size(max = 2000, message = "Details must not exceed 2000 characters")
    private String details;

    public PrivacyRequestSubmitDto() {}

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getRequestType() { return requestType; }
    public void setRequestType(String requestType) { this.requestType = requestType; }

    public String getDetails() { return details; }
    public void setDetails(String details) { this.details = details; }
}
