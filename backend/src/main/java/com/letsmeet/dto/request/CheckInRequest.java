package com.letsmeet.dto.request;

public class CheckInRequest {

    private String qrPayload;
    private String ticketNumber;
    private String method = "QR_SCAN"; // QR_SCAN, MANUAL_ENTRY

    public CheckInRequest() {}

    public String getQrPayload() { return qrPayload; }
    public void setQrPayload(String qrPayload) { this.qrPayload = qrPayload; }

    public String getTicketNumber() { return ticketNumber; }
    public void setTicketNumber(String ticketNumber) { this.ticketNumber = ticketNumber; }

    public String getMethod() { return method; }
    public void setMethod(String method) { this.method = method; }
}
