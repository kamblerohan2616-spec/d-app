package com.letsmeet.dto.request;

public class BoostRequest {

    private String boostType = "STANDARD";
    private int durationHours = 24;

    public BoostRequest() {}

    public BoostRequest(String boostType, int durationHours) {
        this.boostType = boostType;
        this.durationHours = durationHours;
    }

    public String getBoostType() { return boostType; }
    public void setBoostType(String boostType) { this.boostType = boostType; }

    public int getDurationHours() { return durationHours; }
    public void setDurationHours(int durationHours) { this.durationHours = durationHours; }
}
