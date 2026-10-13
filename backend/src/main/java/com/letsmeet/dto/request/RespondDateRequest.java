package com.letsmeet.dto.request;

public class RespondDateRequest {
    private String status; // ACCEPTED, DECLINED, RESCHEDULE
    private String counterSuggestion;

    public RespondDateRequest() {}

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getCounterSuggestion() { return counterSuggestion; }
    public void setCounterSuggestion(String counterSuggestion) { this.counterSuggestion = counterSuggestion; }
}