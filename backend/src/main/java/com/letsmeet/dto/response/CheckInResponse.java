package com.letsmeet.dto.response;

import java.time.LocalDateTime;

public class CheckInResponse {

    private boolean success;
    private String status;
    private String message;
    private String ticketNumber;
    private String attendeeName;
    private String attendeeEmail;
    private String meetupTitle;
    private String ticketTypeName;
    private LocalDateTime checkedInAt;
    private String operatorEmail;

    public CheckInResponse() {}

    public CheckInResponse(boolean success, String status, String message, String ticketNumber, String attendeeName, String attendeeEmail, String meetupTitle, String ticketTypeName, LocalDateTime checkedInAt, String operatorEmail) {
        this.success = success;
        this.status = status;
        this.message = message;
        this.ticketNumber = ticketNumber;
        this.attendeeName = attendeeName;
        this.attendeeEmail = attendeeEmail;
        this.meetupTitle = meetupTitle;
        this.ticketTypeName = ticketTypeName;
        this.checkedInAt = checkedInAt;
        this.operatorEmail = operatorEmail;
    }

    public boolean isSuccess() { return success; }
    public void setSuccess(boolean success) { this.success = success; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getTicketNumber() { return ticketNumber; }
    public void setTicketNumber(String ticketNumber) { this.ticketNumber = ticketNumber; }

    public String getAttendeeName() { return attendeeName; }
    public void setAttendeeName(String attendeeName) { this.attendeeName = attendeeName; }

    public String getAttendeeEmail() { return attendeeEmail; }
    public void setAttendeeEmail(String attendeeEmail) { this.attendeeEmail = attendeeEmail; }

    public String getMeetupTitle() { return meetupTitle; }
    public void setMeetupTitle(String meetupTitle) { this.meetupTitle = meetupTitle; }

    public String getTicketTypeName() { return ticketTypeName; }
    public void setTicketTypeName(String ticketTypeName) { this.ticketTypeName = ticketTypeName; }

    public LocalDateTime getCheckedInAt() { return checkedInAt; }
    public void setCheckedInAt(LocalDateTime checkedInAt) { this.checkedInAt = checkedInAt; }

    public String getOperatorEmail() { return operatorEmail; }
    public void setOperatorEmail(String operatorEmail) { this.operatorEmail = operatorEmail; }
}
