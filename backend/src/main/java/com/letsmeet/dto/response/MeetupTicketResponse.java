package com.letsmeet.dto.response;

import com.letsmeet.entity.enums.TicketStatus;
import java.time.LocalDateTime;

public class MeetupTicketResponse {

    private Long id;
    private String ticketNumber;
    private String bookingReference;
    private Long meetupId;
    private String meetupSlug;
    private String meetupTitle;
    private String meetupCoverImageUrl;
    private LocalDateTime meetupStartDateTime;
    private LocalDateTime meetupEndDateTime;
    private String meetupVenueName;
    private String meetupVenueAddress;
    private String meetupCity;
    private Long ticketTypeId;
    private String ticketTypeName;
    private String attendeeName;
    private String attendeeEmail;
    private String qrPayload;
    private TicketStatus status;
    private LocalDateTime checkedInAt;
    private LocalDateTime createdAt;

    public MeetupTicketResponse() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTicketNumber() { return ticketNumber; }
    public void setTicketNumber(String ticketNumber) { this.ticketNumber = ticketNumber; }

    public String getBookingReference() { return bookingReference; }
    public void setBookingReference(String bookingReference) { this.bookingReference = bookingReference; }

    public Long getMeetupId() { return meetupId; }
    public void setMeetupId(Long meetupId) { this.meetupId = meetupId; }

    public String getMeetupSlug() { return meetupSlug; }
    public void setMeetupSlug(String meetupSlug) { this.meetupSlug = meetupSlug; }

    public String getMeetupTitle() { return meetupTitle; }
    public void setMeetupTitle(String meetupTitle) { this.meetupTitle = meetupTitle; }
    public void setTitle(String meetupTitle) { this.meetupTitle = meetupTitle; }

    public String getMeetupCoverImageUrl() { return meetupCoverImageUrl; }
    public void setMeetupCoverImageUrl(String meetupCoverImageUrl) { this.meetupCoverImageUrl = meetupCoverImageUrl; }

    public LocalDateTime getMeetupStartDateTime() { return meetupStartDateTime; }
    public void setMeetupStartDateTime(LocalDateTime meetupStartDateTime) { this.meetupStartDateTime = meetupStartDateTime; }

    public LocalDateTime getMeetupEndDateTime() { return meetupEndDateTime; }
    public void setMeetupEndDateTime(LocalDateTime meetupEndDateTime) { this.meetupEndDateTime = meetupEndDateTime; }

    public String getMeetupVenueName() { return meetupVenueName; }
    public void setMeetupVenueName(String meetupVenueName) { this.meetupVenueName = meetupVenueName; }

    public String getMeetupVenueAddress() { return meetupVenueAddress; }
    public void setMeetupVenueAddress(String meetupVenueAddress) { this.meetupVenueAddress = meetupVenueAddress; }

    public String getMeetupCity() { return meetupCity; }
    public void setMeetupCity(String meetupCity) { this.meetupCity = meetupCity; }

    public Long getTicketTypeId() { return ticketTypeId; }
    public void setTicketTypeId(Long ticketTypeId) { this.ticketTypeId = ticketTypeId; }

    public String getTicketTypeName() { return ticketTypeName; }
    public void setTicketTypeName(String ticketTypeName) { this.ticketTypeName = ticketTypeName; }

    public String getAttendeeName() { return attendeeName; }
    public void setAttendeeName(String attendeeName) { this.attendeeName = attendeeName; }

    public String getAttendeeEmail() { return attendeeEmail; }
    public void setAttendeeEmail(String attendeeEmail) { this.attendeeEmail = attendeeEmail; }

    public String getQrPayload() { return qrPayload; }
    public void setQrPayload(String qrPayload) { this.qrPayload = qrPayload; }

    public TicketStatus getStatus() { return status; }
    public void setStatus(TicketStatus status) { this.status = status; }

    public LocalDateTime getCheckedInAt() { return checkedInAt; }
    public void setCheckedInAt(LocalDateTime checkedInAt) { this.checkedInAt = checkedInAt; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
