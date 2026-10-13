package com.letsmeet.dto.response;

import com.letsmeet.entity.enums.BookingStatus;
import com.letsmeet.entity.enums.TicketStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public class AttendeeResponse {

    private Long ticketId;
    private String ticketNumber;
    private String bookingReference;
    private String attendeeName;
    private String attendeeEmail;
    private String ticketTypeName;
    private BookingStatus bookingStatus;
    private BigDecimal unitPrice;
    private String currency;
    private LocalDateTime purchasedAt;
    private TicketStatus ticketStatus;
    private LocalDateTime checkedInAt;
    private String checkedInByEmail;

    public AttendeeResponse() {}

    public Long getTicketId() { return ticketId; }
    public void setTicketId(Long ticketId) { this.ticketId = ticketId; }

    public String getTicketNumber() { return ticketNumber; }
    public void setTicketNumber(String ticketNumber) { this.ticketNumber = ticketNumber; }

    public String getBookingReference() { return bookingReference; }
    public void setBookingReference(String bookingReference) { this.bookingReference = bookingReference; }

    public String getAttendeeName() { return attendeeName; }
    public void setAttendeeName(String attendeeName) { this.attendeeName = attendeeName; }

    public String getAttendeeEmail() { return attendeeEmail; }
    public void setAttendeeEmail(String attendeeEmail) { this.attendeeEmail = attendeeEmail; }

    public String getTicketTypeName() { return ticketTypeName; }
    public void setTicketTypeName(String ticketTypeName) { this.ticketTypeName = ticketTypeName; }

    public BookingStatus getBookingStatus() { return bookingStatus; }
    public void setBookingStatus(BookingStatus bookingStatus) { this.bookingStatus = bookingStatus; }

    public BigDecimal getUnitPrice() { return unitPrice; }
    public void setUnitPrice(BigDecimal unitPrice) { this.unitPrice = unitPrice; }

    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }

    public LocalDateTime getPurchasedAt() { return purchasedAt; }
    public void setPurchasedAt(LocalDateTime purchasedAt) { this.purchasedAt = purchasedAt; }

    public TicketStatus getTicketStatus() { return ticketStatus; }
    public void setTicketStatus(TicketStatus ticketStatus) { this.ticketStatus = ticketStatus; }

    public LocalDateTime getCheckedInAt() { return checkedInAt; }
    public void setCheckedInAt(LocalDateTime checkedInAt) { this.checkedInAt = checkedInAt; }

    public String getCheckedInByEmail() { return checkedInByEmail; }
    public void setCheckedInByEmail(String checkedInByEmail) { this.checkedInByEmail = checkedInByEmail; }
}
