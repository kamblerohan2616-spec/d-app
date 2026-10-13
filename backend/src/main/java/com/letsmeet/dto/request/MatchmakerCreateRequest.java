package com.letsmeet.dto.request;

public class MatchmakerCreateRequest {
    private String preferencesSummary;
    private String notes;

    public MatchmakerCreateRequest() {}
    public String getPreferencesSummary() { return preferencesSummary; }
    public void setPreferencesSummary(String preferencesSummary) { this.preferencesSummary = preferencesSummary; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
