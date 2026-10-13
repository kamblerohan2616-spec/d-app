package com.letsmeet.dto.request;

public class DateFeedbackRequest {
    private String feedback; // WOULD_MEET_AGAIN, GOOD_CONNECTION, NOT_A_MATCH, SAFETY_CONCERN
    private String privateNotes;

    public DateFeedbackRequest() {}

    public String getFeedback() { return feedback; }
    public void setFeedback(String feedback) { this.feedback = feedback; }

    public String getRating() { return feedback; }
    public void setRating(String rating) { this.feedback = rating; }

    public String getPrivateNotes() { return privateNotes; }
    public void setPrivateNotes(String privateNotes) { this.privateNotes = privateNotes; }
}
