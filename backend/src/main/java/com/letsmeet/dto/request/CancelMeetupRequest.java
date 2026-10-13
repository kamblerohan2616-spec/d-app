package com.letsmeet.dto.request;

import jakarta.validation.constraints.NotBlank;

public class CancelMeetupRequest {

    @NotBlank(message = "Cancellation reason is required")
    private String reason;

    public CancelMeetupRequest() {}

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
}
