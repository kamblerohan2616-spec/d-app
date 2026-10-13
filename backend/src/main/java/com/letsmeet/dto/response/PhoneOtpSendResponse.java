package com.letsmeet.dto.response;

public class PhoneOtpSendResponse {
    private boolean success;
    private String message;
    private int cooldownSeconds;

    public PhoneOtpSendResponse() {}
    public PhoneOtpSendResponse(boolean success, String message, int cooldownSeconds) {
        this.success = success;
        this.message = message;
        this.cooldownSeconds = cooldownSeconds;
    }
    public boolean isSuccess() { return success; }
    public void setSuccess(boolean success) { this.success = success; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public int getCooldownSeconds() { return cooldownSeconds; }
    public void setCooldownSeconds(int cooldownSeconds) { this.cooldownSeconds = cooldownSeconds; }
}
