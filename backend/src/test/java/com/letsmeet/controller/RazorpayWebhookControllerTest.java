package com.letsmeet.controller;

import com.letsmeet.entity.*;
import com.letsmeet.entity.enums.BookingStatus;
import com.letsmeet.entity.enums.MeetupPaymentStatus;
import com.letsmeet.entity.enums.PaymentStatus;
import com.letsmeet.repository.*;
import com.letsmeet.service.payment.RazorpayClientService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class RazorpayWebhookControllerTest {

    @Mock
    private RazorpayClientService razorpayClientService;
    @Mock
    private WebhookEventRepository webhookEventRepository;
    @Mock
    private PaymentRepository paymentRepository;
    @Mock
    private MeetupPaymentRepository meetupPaymentRepository;
    @Mock
    private MeetupBookingRepository bookingRepository;
    @Mock
    private MeetupTicketRepository ticketRepository;
    @Mock
    private SubscriptionRepository subscriptionRepository;

    @InjectMocks
    private RazorpayWebhookController webhookController;

    private User sampleUser;

    @BeforeEach
    void setUp() {
        sampleUser = new User();
        sampleUser.setId(100L);
        sampleUser.setEmail("julian@letsmeet.test");
        sampleUser.setFullName("Julian Vance");
    }

    @Test
    @DisplayName("handleRazorpayWebhook: rejects when signature or body is missing")
    void handleRazorpayWebhook_RejectsMissingSignatureOrBody() {
        ResponseEntity<Map<String, Object>> res1 = webhookController.handleRazorpayWebhook(null, "evt_1", "{}");
        assertEquals(HttpStatus.BAD_REQUEST, res1.getStatusCode());

        ResponseEntity<Map<String, Object>> res2 = webhookController.handleRazorpayWebhook("sig_1", "evt_1", null);
        assertEquals(HttpStatus.BAD_REQUEST, res2.getStatusCode());

        ResponseEntity<Map<String, Object>> res3 = webhookController.handleRazorpayWebhook("", "evt_1", "{}");
        assertEquals(HttpStatus.BAD_REQUEST, res3.getStatusCode());
    }

    @Test
    @DisplayName("handleRazorpayWebhook: rejects when signature verification fails")
    void handleRazorpayWebhook_RejectsInvalidSignature() {
        String payload = "{\"event\":\"payment.captured\"}";
        when(razorpayClientService.verifyWebhookSignature(payload, "invalid_sig")).thenReturn(false);

        ResponseEntity<Map<String, Object>> response = webhookController.handleRazorpayWebhook("invalid_sig", "evt_1", payload);
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertEquals("Invalid webhook signature", response.getBody().get("message"));
        verify(webhookEventRepository, never()).save(any());
    }

    @Test
    @DisplayName("handleRazorpayWebhook: duplicate event is ignored idempotently")
    void handleRazorpayWebhook_DuplicateEventIgnored() {
        String payload = "{\"id\":\"evt_duplicate_123\",\"event\":\"payment.captured\"}";
        when(razorpayClientService.verifyWebhookSignature(payload, "valid_sig")).thenReturn(true);
        when(webhookEventRepository.existsByEventId("evt_duplicate_123")).thenReturn(true);

        ResponseEntity<Map<String, Object>> response = webhookController.handleRazorpayWebhook("valid_sig", null, payload);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("duplicate_ignored", response.getBody().get("status"));
        verify(webhookEventRepository, never()).save(any());
        verify(paymentRepository, never()).save(any());
    }

    @Test
    @DisplayName("handleRazorpayWebhook: reconciles membership payment on payment.captured")
    void handleRazorpayWebhook_ReconcilesMembershipPayment() {
        String payload = """
                {
                    "id": "evt_mem_123",
                    "event": "payment.captured",
                    "payload": {
                        "payment": {
                            "entity": {
                                "id": "pay_mem_999",
                                "order_id": "order_mem_111"
                            }
                        }
                    }
                }
                """;

        when(razorpayClientService.verifyWebhookSignature(eq(payload), eq("valid_sig"))).thenReturn(true);
        when(webhookEventRepository.existsByEventId("evt_mem_123")).thenReturn(false);

        Subscription subscription = new Subscription();
        subscription.setId(50L);
        subscription.setUser(sampleUser);
        subscription.setStatus("PENDING");

        Payment payment = new Payment(sampleUser, subscription, new BigDecimal("49.00"), "INR", PaymentStatus.PENDING);
        payment.setId(200L);
        payment.setProviderOrderId("order_mem_111");

        when(meetupPaymentRepository.findByProviderOrderId("order_mem_111")).thenReturn(Optional.empty());
        when(paymentRepository.findByProviderOrderId("order_mem_111")).thenReturn(Optional.of(payment));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));
        when(subscriptionRepository.findActiveSubscription(eq(100L), any())).thenReturn(Optional.empty());

        ResponseEntity<Map<String, Object>> response = webhookController.handleRazorpayWebhook("valid_sig", null, payload);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("processed", response.getBody().get("status"));
        assertEquals(PaymentStatus.SUCCESS, payment.getStatus());
        assertEquals("pay_mem_999", payment.getProviderPaymentId());
        assertEquals("ACTIVE", subscription.getStatus());

        verify(webhookEventRepository).save(any(WebhookEvent.class));
        verify(paymentRepository).save(payment);
        verify(subscriptionRepository).save(subscription);
    }

    @Test
    @DisplayName("handleRazorpayWebhook: reconciles meetup payment and confirms booking on payment.captured")
    void handleRazorpayWebhook_ReconcilesMeetupPayment() {
        String payload = """
                {
                    "id": "evt_meetup_456",
                    "event": "payment.captured",
                    "payload": {
                        "payment": {
                            "entity": {
                                "id": "pay_meetup_888",
                                "order_id": "order_meetup_222"
                            }
                        }
                    }
                }
                """;

        when(razorpayClientService.verifyWebhookSignature(eq(payload), eq("valid_sig"))).thenReturn(true);
        when(webhookEventRepository.existsByEventId("evt_meetup_456")).thenReturn(false);

        Meetup meetup = new Meetup();
        meetup.setId(10L);
        meetup.setTitle("Sunset Wine & Conversation");

        MeetupBooking booking = new MeetupBooking();
        booking.setId(77L);
        booking.setUser(sampleUser);
        booking.setMeetup(meetup);
        booking.setQuantity(1);
        booking.setBookingReference("AMR-BK-TEST-77");
        booking.setStatus(BookingStatus.PENDING);

        MeetupPayment meetupPayment = new MeetupPayment();
        meetupPayment.setId(33L);
        meetupPayment.setBooking(booking);
        meetupPayment.setProviderOrderId("order_meetup_222");
        meetupPayment.setStatus(MeetupPaymentStatus.PENDING);

        when(meetupPaymentRepository.findByProviderOrderId("order_meetup_222")).thenReturn(Optional.of(meetupPayment));
        when(meetupPaymentRepository.save(any(MeetupPayment.class))).thenAnswer(inv -> inv.getArgument(0));
        when(bookingRepository.save(any(MeetupBooking.class))).thenAnswer(inv -> inv.getArgument(0));
        when(ticketRepository.findByBookingId(77L)).thenReturn(Collections.emptyList());

        ResponseEntity<Map<String, Object>> response = webhookController.handleRazorpayWebhook("valid_sig", null, payload);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("processed", response.getBody().get("status"));
        assertEquals(MeetupPaymentStatus.SUCCESS, meetupPayment.getStatus());
        assertEquals("pay_meetup_888", meetupPayment.getProviderPaymentId());
        assertEquals(BookingStatus.CONFIRMED, booking.getStatus());

        verify(webhookEventRepository).save(any(WebhookEvent.class));
        verify(meetupPaymentRepository).save(meetupPayment);
        verify(bookingRepository).save(booking);
        verify(ticketRepository).save(any(MeetupTicket.class));
    }
}
