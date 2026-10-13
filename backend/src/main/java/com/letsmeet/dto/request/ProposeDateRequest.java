package com.letsmeet.dto.request;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public class ProposeDateRequest {
    @NotNull(message = "Match ID is required")
    private Long matchId;

    @NotNull(message = "Proposed date is required")
    private LocalDate proposedDate;

    private String proposedTime;
    private String location;
    private String dateType;
    private String notes;

    public ProposeDateRequest() {}

    public Long getMatchId() { return matchId; }
    public void setMatchId(Long matchId) { this.matchId = matchId; }

    public LocalDate getProposedDate() { return proposedDate; }
    public void setProposedDate(LocalDate proposedDate) { this.proposedDate = proposedDate; }

    public String getProposedTime() { return proposedTime; }
    public void setProposedTime(String proposedTime) { this.proposedTime = proposedTime; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public String getDateType() { return dateType; }
    public void setDateType(String dateType) { this.dateType = dateType; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}