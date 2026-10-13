package com.letsmeet.dto.response;

import com.letsmeet.entity.enums.BookingStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class MeetupBookingResponse {

    private Long id;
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
    private Integer quantity;
    private BigDecimal unitPrice;
    private BigDecimal subtotalAmount;
    private BigDecimal taxAmount;
    private BigDecimal totalAmount;
    private String currency;
    private BookingStatus status;
    private LocalDateTime reservationExpiresAt;
    private String attendeeName;
    private String attendeeEmail;
    private String customerNotes;
    private List<MeetupTicketResponse> tickets = new ArrayList<>();
    private MeetupPaymentResponse payment;
    private LocalDateTime createdAt;

    public MeetupBookingResponse() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getBookingReference() { return bookingReference; }
    public void setBookingReference(String bookingReference) { this.bookingReference = bookingReference; }

    public Long getMeetupId() { return meetupId; }
    public void setMeetupId(Long meetupId) { this.meetupId = meetupId; }

    public String getMeetupSlug() { return meetupSlug; }
    public void setMeetupSlug(String meetupSlug) { this.meetupSlug = meetupSlug; }

    public String getMeetupTitle() { return meetupTitle; }
    public void setMeetupTitle(String meetupTitle) { this.meetupTitle = meetupTitle; }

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

    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }

    public BigDecimal getUnitPrice() { return unitPrice; }
    public void setUnitPrice(BigDecimal unitPrice) { this.unitPrice = unitPrice; }

    public BigDecimal getSubtotalAmount() { return subtotalAmount; }
    public void setSubtotalAmount(BigDecimal subtotalAmount) { this.subtotalAmount = subtotalAmount; }

    public BigDecimal getTaxAmount() { return taxAmount; }
    public void setTaxAmount(BigDecimal taxAmount) { this.taxAmount = taxAmount; }

    public BigDecimal getTotalAmount() { return totalAmount; }
    public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }

    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }

    public BookingStatus getStatus() { return status; }
    public void setStatus(BookingStatus status) { this.status = status; }

    public LocalDateTime getReservationExpiresAt() { return reservationExpiresAt; }
    public void setReservationExpiresAt(LocalDateTime reservationExpiresAt) { this.reservationExpiresAt = reservationExpiresAt; }

    public String getAttendeeName() { return attendeeName; }
    public void setAttendeeName(String attendeeName) { this.attendeeName = attendeeName; }

    public String getAttendeeEmail() { return attendeeEmail; }
    public void setAttendeeEmail(String attendeeEmail) { this.attendeeEmail = attendeeEmail; }

    public String getCustomerNotes() { return customerNotes; }
    public void setCustomerNotes(String customerNotes) { this.customerNotes = customerNotes; }

    public List<MeetupTicketResponse> getTickets() { return tickets; }
    public void setTickets(List<MeetupTicketResponse> tickets) { this.tickets = tickets; }

    public MeetupPaymentResponse getPayment() { return payment; }
    public void setPayment(MeetupPaymentResponse payment) { this.payment = payment; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
