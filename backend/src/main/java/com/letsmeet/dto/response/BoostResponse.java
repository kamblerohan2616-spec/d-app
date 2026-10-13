package com.letsmeet.dto.response;

import java.time.Instant;

public class BoostResponse {

    private Long id;
    private String boostType;
    private int durationHours;
    private Instant startTime;
    private Instant endTime;
    private boolean active;

    public BoostResponse() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getBoostType() { return boostType; }
    public void setBoostType(String boostType) { this.boostType = boostType; }

    public int getDurationHours() { return durationHours; }
    public void setDurationHours(int durationHours) { this.durationHours = durationHours; }

    public Instant getStartTime() { return startTime; }
    public void setStartTime(Instant startTime) { this.startTime = startTime; }

    public Instant getEndTime() { return endTime; }
    public void setEndTime(Instant endTime) { this.endTime = endTime; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
