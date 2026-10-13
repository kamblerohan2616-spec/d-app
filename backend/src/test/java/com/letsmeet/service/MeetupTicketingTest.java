package com.letsmeet.service;

import com.letsmeet.dto.request.*;
import com.letsmeet.dto.response.*;
import com.letsmeet.entity.*;
import com.letsmeet.entity.enums.*;
import com.letsmeet.exception.BadRequestException;
import com.letsmeet.exception.ForbiddenException;
import com.letsmeet.repository.*;
import com.letsmeet.service.payment.MeetupPaymentGateway;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MeetupTicketingTest {

    @Mock
    private MeetupRepository meetupRepository;

    @Mock
    private MeetupCategoryRepository categoryRepository;

    @Mock
    private MeetupTicketTypeRepository ticketTypeRepository;

    @Mock
    private MeetupBookingRepository bookingRepository;

    @Mock
    private MeetupPaymentRepository paymentRepository;

    @Mock
    private MeetupTicketRepository ticketRepository;

    @Mock
    private MeetupCheckInLogRepository checkInLogRepository;

    @Mock
    private MeetupRefundRepository refundRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private MeetupPaymentGateway paymentGateway;

    @Mock
    private NotificationRepository notificationRepository;

    @InjectMocks
    private MeetupServiceImpl meetupService;

    private User admin;
    private User member;
    private Meetup meetup;
    private MeetupTicketType ticketType;
    private MeetupBooking booking;
    private MeetupTicket ticket;

    @BeforeEach
    void setUp() {
        admin = new User();
        admin.setId(1L);
        admin.setEmail("admin@letsmeet.com");
        admin.setFullName("Admin Lead");

        member = new User();
        member.setId(2L);
        member.setEmail("member@letsmeet.test");
        member.setFullName("Aria Sharma");

        meetup = new Meetup();
        meetup.setId(10L);
        meetup.setTitle("Art Deco & Café Exploration");
        meetup.setSlug("art-deco-cafe-exploration");
        meetup.setCategoryCode("EXPLORE");
        meetup.setShortSummary("Curated walking tour and coffee tasting");
        meetup.setDescription("Explore beautiful lanes and heritage cafes");
        meetup.setCoverImageUrl("https://images.unsplash.com/cafe.jpg");
        meetup.setCity("Mumbai");
        meetup.setVenueName("Bake House");
        meetup.setVenueAddress("12 Kala Ghoda, Mumbai");
        meetup.setStartDateTime(LocalDateTime.now().plusDays(5));
        meetup.setEndDateTime(LocalDateTime.now().plusDays(5).plusHours(3));
        meetup.setRegistrationDeadline(LocalDateTime.now().plusDays(4));
        meetup.setTotalCapacity(20);
        meetup.setRemainingCapacity(20);
        meetup.setStatus(MeetupStatus.PUBLISHED);

        ticketType = new MeetupTicketType();
        ticketType.setId(100L);
        ticketType.setMeetup(meetup);
        ticketType.setName("Standard Admission");
        ticketType.setPrice(new BigDecimal("500.00"));
        ticketType.setCurrency("INR");
        ticketType.setTotalQuantity(20);
        ticketType.setAvailableQuantity(20);
        ticketType.setPerUserLimit(5);
        ticketType.setIsActive(true);

        booking = new MeetupBooking();
        booking.setId(500L);
        booking.setBookingReference("AMR-BK-TEST-1234");
        booking.setUser(member);
        booking.setMeetup(meetup);
        booking.setTicketType(ticketType);
        booking.setQuantity(2);
        booking.setUnitPrice(new BigDecimal("500.00"));
        booking.setSubtotalAmount(new BigDecimal("1000.00"));
        booking.setTaxAmount(BigDecimal.ZERO);
        booking.setTotalAmount(new BigDecimal("1000.00"));
        booking.setCurrency("INR");
        booking.setStatus(BookingStatus.PENDING);
        booking.setReservationExpiresAt(LocalDateTime.now().plusMinutes(15));
        booking.setAttendeeName("Aria Sharma");
        booking.setAttendeeEmail("member@letsmeet.test");

        ticket = new MeetupTicket();
        ticket.setId(1000L);
        ticket.setTicketNumber("AMR-TK-2026-ABCD1234");
        ticket.setBooking(booking);
        ticket.setMeetup(meetup);
        ticket.setTicketType(ticketType);
        ticket.setUser(member);
        ticket.setQrPayload("LETSMEET-PASS-SECURE-TOKEN-XYZ");
        ticket.setStatus(TicketStatus.VALID);
        ticket.setAttendeeName("Aria Sharma");
        ticket.setAttendeeEmail("member@letsmeet.test");
    }

    @Test
    @DisplayName("1. Admin creates and publishes meetup successfully")
    void adminCanCreateAndPublishMeetup() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(admin));
        when(meetupRepository.existsBySlug(anyString())).thenReturn(false);
        when(meetupRepository.save(any(Meetup.class))).thenAnswer(inv -> {
            Meetup m = inv.getArgument(0);
            m.setId(11L);
            return m;
        });

        CreateMeetupRequest req = new CreateMeetupRequest();
        req.setTitle("Creative Writing & Tea Circle");
        req.setCategoryCode("LEARN");
        req.setShortSummary("Learn fiction writing");
        req.setDescription("Interactive workshop on personal storytelling");
        req.setCoverImageUrl("https://images.unsplash.com/write.jpg");
        req.setCity("Pune");
        req.setVenueName("The Loft");
        req.setVenueAddress("Lane 5, Koregaon Park");
        req.setStartDateTime(LocalDateTime.now().plusDays(7));
        req.setEndDateTime(LocalDateTime.now().plusDays(7).plusHours(2));
        req.setRegistrationDeadline(LocalDateTime.now().plusDays(6));
        req.setTotalCapacity(15);

        MeetupDetailResponse created = meetupService.createMeetup(1L, req);
        assertNotNull(created);
        assertEquals("Creative Writing & Tea Circle", created.getTitle());
        assertEquals(MeetupStatus.DRAFT, created.getStatus());

        // Publish
        when(meetupRepository.findById(11L)).thenReturn(Optional.of(meetup));
        when(ticketTypeRepository.findByMeetupIdOrderBySortOrderAsc(11L)).thenReturn(Collections.singletonList(ticketType));
        when(meetupRepository.save(any(Meetup.class))).thenAnswer(inv -> inv.getArgument(0));

        MeetupDetailResponse published = meetupService.publishMeetup(1L, 11L);
        assertEquals(MeetupStatus.PUBLISHED, published.getStatus());
    }

    @Test
    @DisplayName("2. Public discovery returns only eligible published meetups")
    void publicDiscoveryReturnsPublishedMeetups() {
        Page<Meetup> page = new PageImpl<>(Collections.singletonList(meetup));
        when(meetupRepository.findMeetupsFiltered(eq(MeetupStatus.PUBLISHED), any(), any(), any(), any(), any(), any(Pageable.class)))
                .thenReturn(page);
        when(categoryRepository.findByCode("EXPLORE")).thenReturn(Optional.of(new MeetupCategory("EXPLORE", "City Explorer", "Desc", "Compass", 1)));
        when(ticketTypeRepository.findByMeetupIdAndIsActiveTrueOrderBySortOrderAsc(10L)).thenReturn(Collections.singletonList(ticketType));

        Page<MeetupSummaryResponse> result = meetupService.getPublicMeetups(null, null, null, null, null, null, null, "date_asc", PageRequest.of(0, 10));
        assertEquals(1, result.getTotalElements());
        assertEquals("Art Deco & Café Exploration", result.getContent().get(0).getTitle());
    }

    @Test
    @DisplayName("3. Valid ticket purchase holds capacity and inventory atomically")
    void validTicketCheckoutAtomicallyDeductsCapacity() {
        when(userRepository.findById(2L)).thenReturn(Optional.of(member));
        when(meetupRepository.findById(10L)).thenReturn(Optional.of(meetup));
        when(ticketTypeRepository.findById(100L)).thenReturn(Optional.of(ticketType));
        when(bookingRepository.countActiveTicketsForUserInMeetup(2L, 10L)).thenReturn(0);
        when(meetupRepository.decrementCapacity(10L, 2)).thenReturn(1);
        when(ticketTypeRepository.decrementAvailableQuantity(100L, 2)).thenReturn(1);
        when(bookingRepository.save(any(MeetupBooking.class))).thenAnswer(inv -> inv.getArgument(0));
        when(paymentGateway.createPaymentOrder(any(MeetupBooking.class))).thenReturn(new MeetupPayment());
        when(paymentRepository.save(any(MeetupPayment.class))).thenAnswer(inv -> inv.getArgument(0));

        MeetupCheckoutRequest req = new MeetupCheckoutRequest();
        req.setTicketTypeId(100L);
        req.setQuantity(2);
        req.setAttendeeName("Aria Sharma");
        req.setAttendeeEmail("member@letsmeet.test");

        MeetupBookingResponse resp = meetupService.checkout(2L, 10L, req);
        assertNotNull(resp);
        assertEquals(BookingStatus.PENDING, resp.getStatus());
        assertEquals(2, resp.getQuantity());
        assertEquals(new BigDecimal("1000.00"), resp.getTotalAmount());

        verify(meetupRepository, times(1)).decrementCapacity(10L, 2);
        verify(ticketTypeRepository, times(1)).decrementAvailableQuantity(100L, 2);
    }

    @Test
    @DisplayName("4. Sold out meetup blocks purchase")
    void soldOutMeetupBlocksPurchase() {
        when(userRepository.findById(2L)).thenReturn(Optional.of(member));
        when(meetupRepository.findById(10L)).thenReturn(Optional.of(meetup));
        when(ticketTypeRepository.findById(100L)).thenReturn(Optional.of(ticketType));
        when(bookingRepository.countActiveTicketsForUserInMeetup(2L, 10L)).thenReturn(0);
        when(meetupRepository.decrementCapacity(10L, 2)).thenReturn(0); // Sold out!

        MeetupCheckoutRequest req = new MeetupCheckoutRequest();
        req.setTicketTypeId(100L);
        req.setQuantity(2);
        req.setAttendeeName("Aria Sharma");
        req.setAttendeeEmail("member@letsmeet.test");

        assertThrows(BadRequestException.class, () -> meetupService.checkout(2L, 10L, req));
    }

    @Test
    @DisplayName("5. Complimentory ticket (₹0) directly issues confirmed passes")
    void complimentaryTicketDirectlyConfirmedWithDigitalPass() {
        ticketType.setPrice(BigDecimal.ZERO);
        when(userRepository.findById(2L)).thenReturn(Optional.of(member));
        when(meetupRepository.findById(10L)).thenReturn(Optional.of(meetup));
        when(ticketTypeRepository.findById(100L)).thenReturn(Optional.of(ticketType));
        when(bookingRepository.countActiveTicketsForUserInMeetup(2L, 10L)).thenReturn(0);
        when(meetupRepository.decrementCapacity(10L, 1)).thenReturn(1);
        when(ticketTypeRepository.decrementAvailableQuantity(100L, 1)).thenReturn(1);
        when(bookingRepository.save(any(MeetupBooking.class))).thenAnswer(inv -> inv.getArgument(0));
        when(ticketRepository.save(any(MeetupTicket.class))).thenAnswer(inv -> inv.getArgument(0));
        when(paymentRepository.save(any(MeetupPayment.class))).thenAnswer(inv -> inv.getArgument(0));

        MeetupCheckoutRequest req = new MeetupCheckoutRequest();
        req.setTicketTypeId(100L);
        req.setQuantity(1);
        req.setAttendeeName("Aria Sharma");
        req.setAttendeeEmail("member@letsmeet.test");

        MeetupBookingResponse resp = meetupService.checkout(2L, 10L, req);
        assertEquals(BookingStatus.CONFIRMED, resp.getStatus());
        assertEquals(BigDecimal.ZERO, resp.getTotalAmount());
        verify(ticketRepository, times(1)).save(any(MeetupTicket.class));
    }

    @Test
    @DisplayName("6. Verified payment issues exact tickets idempotently")
    void paymentVerificationIssuesTicketsExactlyOnce() {
        when(bookingRepository.findByBookingReference("AMR-BK-TEST-1234")).thenReturn(Optional.of(booking));
        when(paymentGateway.verifySignature(eq(booking), any(VerifyPaymentRequest.class))).thenReturn(true);
        when(bookingRepository.save(any(MeetupBooking.class))).thenAnswer(inv -> inv.getArgument(0));
        when(paymentRepository.findByBookingId(500L)).thenReturn(Collections.emptyList());
        when(paymentRepository.save(any(MeetupPayment.class))).thenAnswer(inv -> inv.getArgument(0));
        when(ticketRepository.save(any(MeetupTicket.class))).thenAnswer(inv -> inv.getArgument(0));

        VerifyPaymentRequest req = new VerifyPaymentRequest();
        req.setProvider("RAZORPAY");
        req.setProviderOrderId("order_123");
        req.setProviderPaymentId("pay_456");
        req.setProviderSignature("valid_sig");

        MeetupBookingResponse resp = meetupService.verifyPayment(2L, "AMR-BK-TEST-1234", req);
        assertEquals(BookingStatus.CONFIRMED, resp.getStatus());
        // Booking quantity was 2, so 2 tickets issued
        verify(ticketRepository, times(2)).save(any(MeetupTicket.class));

        // Calling again with CONFIRMED booking must return idempotently without duplicate ticket issuance
        booking.setStatus(BookingStatus.CONFIRMED);
        MeetupBookingResponse resp2 = meetupService.verifyPayment(2L, "AMR-BK-TEST-1234", req);
        assertEquals(BookingStatus.CONFIRMED, resp2.getStatus());
        verify(ticketRepository, times(2)).save(any(MeetupTicket.class));
    }

    @Test
    @DisplayName("7. IDOR: User cannot verify or access another user's booking")
    void idorPreventsUnauthorizedBookingAccess() {
        when(bookingRepository.findByBookingReference("AMR-BK-TEST-1234")).thenReturn(Optional.of(booking));

        VerifyPaymentRequest req = new VerifyPaymentRequest();
        assertThrows(ForbiddenException.class, () -> meetupService.verifyPayment(999L, "AMR-BK-TEST-1234", req));
        assertThrows(ForbiddenException.class, () -> meetupService.getBookingByReference(999L, "AMR-BK-TEST-1234"));
    }

    @Test
    @DisplayName("8. Valid QR scan checks in ticket atomically")
    void qrCheckInSuccess() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(admin));
        when(meetupRepository.findById(10L)).thenReturn(Optional.of(meetup));
        when(ticketRepository.findByQrPayload("LETSMEET-PASS-SECURE-TOKEN-XYZ")).thenReturn(Optional.of(ticket));
        when(ticketRepository.save(any(MeetupTicket.class))).thenAnswer(inv -> inv.getArgument(0));
        when(checkInLogRepository.save(any(MeetupCheckInLog.class))).thenAnswer(inv -> inv.getArgument(0));

        CheckInRequest req = new CheckInRequest();
        req.setQrPayload("LETSMEET-PASS-SECURE-TOKEN-XYZ");
        req.setMethod("QR_SCAN");

        CheckInResponse resp = meetupService.checkInTicket(1L, 10L, req);
        assertTrue(resp.isSuccess());
        assertEquals("SUCCESS", resp.getStatus());
        assertEquals(TicketStatus.CHECKED_IN, ticket.getStatus());
        assertNotNull(ticket.getCheckedInAt());
    }

    @Test
    @DisplayName("9. Duplicate QR scan is rejected")
    void duplicateQrScanRejected() {
        ticket.setStatus(TicketStatus.CHECKED_IN);
        ticket.setCheckedInAt(LocalDateTime.now().minusMinutes(5));

        when(userRepository.findById(1L)).thenReturn(Optional.of(admin));
        when(meetupRepository.findById(10L)).thenReturn(Optional.of(meetup));
        when(ticketRepository.findByQrPayload("LETSMEET-PASS-SECURE-TOKEN-XYZ")).thenReturn(Optional.of(ticket));
        when(checkInLogRepository.save(any(MeetupCheckInLog.class))).thenAnswer(inv -> inv.getArgument(0));

        CheckInRequest req = new CheckInRequest();
        req.setQrPayload("LETSMEET-PASS-SECURE-TOKEN-XYZ");

        CheckInResponse resp = meetupService.checkInTicket(1L, 10L, req);
        assertFalse(resp.isSuccess());
        assertEquals("ALREADY_CHECKED_IN", resp.getStatus());
    }

    @Test
    @DisplayName("10. Ticket from another meetup is rejected at entrance")
    void wrongMeetupTicketRejected() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(admin));
        when(meetupRepository.findById(99L)).thenReturn(Optional.of(new Meetup())); // Different meetup!
        when(ticketRepository.findByQrPayload("LETSMEET-PASS-SECURE-TOKEN-XYZ")).thenReturn(Optional.of(ticket));
        when(checkInLogRepository.save(any(MeetupCheckInLog.class))).thenAnswer(inv -> inv.getArgument(0));

        CheckInRequest req = new CheckInRequest();
        req.setQrPayload("LETSMEET-PASS-SECURE-TOKEN-XYZ");

        CheckInResponse resp = meetupService.checkInTicket(1L, 99L, req);
        assertFalse(resp.isSuccess());
        assertEquals("INVALID_MEETUP", resp.getStatus());
    }

    @Test
    @DisplayName("11. Admin refund invalidates tickets and persists refund audit")
    void adminRefundInvalidatesTickets() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(admin));
        when(bookingRepository.findByBookingReference("AMR-BK-TEST-1234")).thenReturn(Optional.of(booking));
        when(bookingRepository.save(any(MeetupBooking.class))).thenAnswer(inv -> inv.getArgument(0));
        when(ticketRepository.findByBookingId(500L)).thenReturn(Collections.singletonList(ticket));
        when(ticketRepository.save(any(MeetupTicket.class))).thenAnswer(inv -> inv.getArgument(0));
        when(refundRepository.save(any(MeetupRefund.class))).thenAnswer(inv -> inv.getArgument(0));

        RefundBookingRequest req = new RefundBookingRequest();
        req.setReason("Attendee requested cancellation in advance");

        MeetupBookingResponse resp = meetupService.processAdminRefund(1L, "AMR-BK-TEST-1234", req);
        assertEquals(BookingStatus.REFUNDED, resp.getStatus());
        assertEquals(TicketStatus.REFUNDED, ticket.getStatus());
        verify(refundRepository, times(1)).save(any(MeetupRefund.class));
    }

    @Test
    @DisplayName("12. Expired checkout reservations release capacity")
    void expiredReservationsReleaseCapacity() {
        booking.setStatus(BookingStatus.PENDING);
        booking.setReservationExpiresAt(LocalDateTime.now().minusMinutes(1));
        when(bookingRepository.findByStatusAndReservationExpiresAtBefore(eq(BookingStatus.PENDING), any(LocalDateTime.class)))
                .thenReturn(Collections.singletonList(booking));

        meetupService.releaseExpiredReservations();

        assertEquals(BookingStatus.EXPIRED, booking.getStatus());
        verify(meetupRepository, times(1)).incrementCapacity(10L, 2);
        verify(ticketTypeRepository, times(1)).incrementAvailableQuantity(100L, 2);
    }
}
