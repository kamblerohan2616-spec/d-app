package com.letsmeet.service;

import com.letsmeet.dto.request.*;
import com.letsmeet.dto.response.*;
import com.letsmeet.entity.enums.MeetupStatus;
import com.letsmeet.entity.enums.TicketStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.util.List;

public interface MeetupService {

    // Categories
    List<MeetupCategoryResponse> getCategories();

    // Public Discovery
    Page<MeetupSummaryResponse> getPublicMeetups(String category, String city, String timeFilter,
                                                 BigDecimal minPrice, BigDecimal maxPrice, Boolean freeOnly,
                                                 String search, String sortBy, Pageable pageable);

    List<MeetupSummaryResponse> getFeaturedMeetups();

    MeetupDetailResponse getMeetupBySlugOrId(String slugOrId);

    // Admin Meetup Operations
    MeetupDetailResponse createMeetup(Long adminUserId, CreateMeetupRequest request);

    MeetupDetailResponse updateMeetup(Long adminUserId, Long meetupId, UpdateMeetupRequest request);

    MeetupDetailResponse publishMeetup(Long adminUserId, Long meetupId);

    MeetupDetailResponse unpublishMeetup(Long adminUserId, Long meetupId);

    MeetupDetailResponse cancelMeetup(Long adminUserId, Long meetupId, String reason);

    Page<MeetupSummaryResponse> getAdminMeetups(MeetupStatus status, String category, String city, String search, Pageable pageable);

    MeetupDetailResponse getAdminMeetupDetail(Long meetupId);

    MeetupOverviewResponse getAdminOverview();

    // Ticket Types
    MeetupTicketTypeResponse addTicketType(Long adminUserId, Long meetupId, CreateTicketTypeRequest request);

    MeetupTicketTypeResponse updateTicketType(Long adminUserId, Long meetupId, Long ticketTypeId, CreateTicketTypeRequest request);

    void deleteTicketType(Long adminUserId, Long meetupId, Long ticketTypeId);

    // Booking & Tickets (Authenticated Member)
    MeetupBookingResponse checkout(Long userId, Long meetupId, MeetupCheckoutRequest request);

    MeetupBookingResponse verifyPayment(Long userId, String bookingReference, VerifyPaymentRequest request);

    MeetupBookingResponse cancelBooking(Long userId, String bookingReference, String reason);

    MeetupBookingResponse getBookingByReference(Long userId, String bookingReference);

    Page<MeetupBookingResponse> getUserBookings(Long userId, Pageable pageable);

    Page<MeetupTicketResponse> getUserTickets(Long userId, Pageable pageable);

    MeetupTicketResponse getTicketByNumber(Long userId, String ticketNumber);

    // QR Check-in & Attendee Management (Admin / Staff)
    CheckInResponse checkInTicket(Long operatorUserId, Long meetupId, CheckInRequest request);

    Page<AttendeeResponse> getMeetupAttendees(Long meetupId, TicketStatus status, String search, Pageable pageable);

    MeetupBookingResponse processAdminRefund(Long adminUserId, String bookingReference, RefundBookingRequest request);

    void releaseExpiredReservations();
}
