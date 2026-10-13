package com.letsmeet.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class SpecialInterestRequest {

    @NotBlank(message = "Special interest note is required")
    @Size(max = 500, message = "Special note cannot exceed 500 characters")
    private String note;

    public SpecialInterestRequest() {}

    public SpecialInterestRequest(String note) { this.note = note; }

    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }
}
