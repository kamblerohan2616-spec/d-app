package com.letsmeet.controller;

import com.letsmeet.entity.*;
import com.letsmeet.entity.enums.BookingStatus;
import com.letsmeet.entity.enums.MeetupPaymentStatus;
import com.letsmeet.entity.enums.PaymentStatus;
import com.letsmeet.entity.enums.TicketStatus;
import com.letsmeet.repository.*;
import com.letsmeet.service.payment.RazorpayClientService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/webhooks")
@Tag(name = "Webhooks", description = "Provider asynchronous webhook ingestion endpoints")
public class RazorpayWebhookController {

    private static final Logger log = LoggerFactory.getLogger(RazorpayWebhookController.class);

    private final RazorpayClientService razorpayClientService;
    private final WebhookEventRepository webhookEventRepository;
    private final PaymentRepository paymentRepository;
    private final MeetupPaymentRepository meetupPaymentRepository;
    private final MeetupBookingRepository bookingRepository;
    private final MeetupTicketRepository ticketRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final ObjectMapper objectMapper;

    @Autowired(required = false)
    private NotificationRepository notificationRepository;

    public RazorpayWebhookController(RazorpayClientService razorpayClientService,
                                     WebhookEventRepository webhookEventRepository,
                                     PaymentRepository paymentRepository,
                                     MeetupPaymentRepository meetupPaymentRepository,
                                     MeetupBookingRepository bookingRepository,
                                     MeetupTicketRepository ticketRepository,
                                     SubscriptionRepository subscriptionRepository) {
        this.razorpayClientService = razorpayClientService;
        this.webhookEventRepository = webhookEventRepository;
        this.paymentRepository = paymentRepository;
        this.meetupPaymentRepository = meetupPaymentRepository;
        this.bookingRepository = bookingRepository;
        this.ticketRepository = ticketRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.objectMapper = new ObjectMapper();
    }

    @PostMapping("/razorpay")
    @Operation(summary = "Process asynchronous payment and refund events from Razorpay")
    @Transactional
    public ResponseEntity<Map<String, Object>> handleRazorpayWebhook(
            @RequestHeader(value = "X-Razorpay-Signature", required = false) String signature,
            @RequestHeader(value = "X-Razorpay-Event-Id", required = false) String headerEventId,
            @RequestBody String rawBody
    ) {
        // 1. Mandatory cryptographic signature verification
        if (signature == null || signature.isBlank() || rawBody == null || rawBody.isBlank()) {
            log.warn("Rejected Razorpay webhook: Missing signature header or empty payload.");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("status", "error", "message", "Missing webhook signature or payload"));
        }

        if (razorpayClientService == null || !razorpayClientService.verifyWebhookSignature(rawBody, signature)) {
            log.warn("Rejected Razorpay webhook: Cryptographic HMAC signature mismatch.");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("status", "error", "message", "Invalid webhook signature"));
        }

        // 2. Parse payload safely
        JsonNode rootNode;
        try {
            rootNode = objectMapper.readTree(rawBody);
        } catch (Exception e) {
            log.error("Failed to parse Razorpay webhook payload: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("status", "error", "message", "Malformed JSON payload"));
        }

        String eventId = headerEventId;
        if ((eventId == null || eventId.isBlank()) && rootNode.hasNonNull("id")) {
            eventId = rootNode.get("id").asText();
        }
        if ((eventId == null || eventId.isBlank()) && rootNode.hasNonNull("event_id")) {
            eventId = rootNode.get("event_id").asText();
        }
        if (eventId == null || eventId.isBlank()) {
            eventId = "evt_" + UUID.nameUUIDFromBytes(rawBody.getBytes());
        }

        String eventType = rootNode.hasNonNull("event") ? rootNode.get("event").asText() : "unknown";

        // 3. Idempotency protection
        if (webhookEventRepository.existsByEventId(eventId)) {
            log.info("Duplicate Razorpay webhook event {} ({}) already processed. Ignoring.", eventId, eventType);
            return ResponseEntity.ok(Map.of("status", "duplicate_ignored", "eventId", eventId));
        }

        // Record event identifier to guarantee at-most-once processing
        WebhookEvent eventRecord = new WebhookEvent(eventId, eventType, "RAZORPAY", rawBody);
        webhookEventRepository.save(eventRecord);

        log.info("Processing verified Razorpay webhook event: {} (Type: {})", eventId, eventType);

        // 4. Dispatch event by type
        switch (eventType) {
            case "payment.captured":
            case "order.paid":
                processPaymentSuccessEvent(rootNode);
                break;

            case "payment.failed":
                processPaymentFailedEvent(rootNode);
                break;

            case "refund.processed":
            case "refund.created":
                processRefundEvent(rootNode);
                break;

            default:
                log.info("Unhandled Razorpay webhook event type: {}. Acknowledging safely.", eventType);
                break;
        }

        return ResponseEntity.ok(Map.of("status", "processed", "eventId", eventId, "event", eventType));
    }

    private void processPaymentSuccessEvent(JsonNode rootNode) {
        JsonNode payload = rootNode.path("payload");
        JsonNode paymentEntity = payload.path("payment").path("entity");
        JsonNode orderEntity = payload.path("order").path("entity");

        String orderId = null;
        if (orderEntity.hasNonNull("id")) {
            orderId = orderEntity.get("id").asText();
        } else if (paymentEntity.hasNonNull("order_id")) {
            orderId = paymentEntity.get("order_id").asText();
        }

        String paymentId = paymentEntity.hasNonNull("id") ? paymentEntity.get("id").asText() : null;

        if (orderId == null || orderId.isBlank()) {
            log.warn("payment.captured webhook missing order_id. Skipping reconciliation.");
            return;
        }

        // Check Meetups payment reconciliation
        Optional<MeetupPayment> meetupPaymentOpt = meetupPaymentRepository.findByProviderOrderId(orderId);
        if (meetupPaymentOpt.isPresent()) {
            reconcileMeetupPaymentSuccess(meetupPaymentOpt.get(), paymentId);
            return;
        }

        // Check Membership payment reconciliation
        Optional<Payment> membershipPaymentOpt = paymentRepository.findByProviderOrderId(orderId);
        if (membershipPaymentOpt.isPresent()) {
            reconcileMembershipPaymentSuccess(membershipPaymentOpt.get(), paymentId);
            return;
        }

        log.warn("Webhook payment captured for order {}, but no matching internal order found.", orderId);
    }

    private void reconcileMeetupPaymentSuccess(MeetupPayment payment, String paymentId) {
        MeetupBooking booking = payment.getBooking();
        if (booking == null) return;

        if (paymentId != null && !paymentId.isBlank()) {
            payment.setProviderPaymentId(paymentId);
        }
        payment.setStatus(MeetupPaymentStatus.SUCCESS);
        payment.setVerifiedAt(LocalDateTime.now());
        meetupPaymentRepository.save(payment);

        if (booking.getStatus() == BookingStatus.PENDING) {
            booking.setStatus(BookingStatus.CONFIRMED);
            booking.setReservationExpiresAt(null);
            MeetupBooking savedBooking = bookingRepository.save(booking);

            // Ensure tickets are issued idempotently
            List<MeetupTicket> existingTickets = ticketRepository.findByBookingId(savedBooking.getId());
            if (existingTickets.isEmpty()) {
                issueDigitalTickets(savedBooking);
            }

            if (notificationRepository != null && savedBooking.getUser() != null) {
                Notification notif = new Notification();
                notif.setUser(savedBooking.getUser());
                notif.setType("MEETUP_BOOKING_CONFIRMED");
                notif.setTitle("Meetup Passes Confirmed: " + savedBooking.getMeetup().getTitle());
                notif.setMessage("Your admission pass for " + savedBooking.getMeetup().getTitle() + " is confirmed via provider webhook.");
                notif.setLink("/my-tickets");
                notif.setRead(false);
                notificationRepository.save(notif);
            }
            log.info("Confirmed Meetup booking {} via Razorpay webhook.", booking.getBookingReference());
        }
    }

    private void reconcileMembershipPaymentSuccess(Payment payment, String paymentId) {
        if (paymentId != null && !paymentId.isBlank()) {
            payment.setProviderPaymentId(paymentId);
            payment.setTransactionId(paymentId);
        }
        payment.setStatus(PaymentStatus.SUCCESS);
        payment.setCompletedAt(LocalDateTime.now());
        Payment saved = paymentRepository.save(payment);

        Subscription sub = saved.getSubscription();
        if (sub != null && !"ACTIVE".equalsIgnoreCase(sub.getStatus())) {
            subscriptionRepository.findActiveSubscription(saved.getUser().getId(), LocalDateTime.now())
                    .ifPresent(active -> {
                        if (!active.getId().equals(sub.getId())) {
                            active.setStatus("CANCELLED");
                            subscriptionRepository.save(active);
                        }
                    });

            sub.setStatus("ACTIVE");
            sub.setCurrentPeriodStart(LocalDateTime.now());
            subscriptionRepository.save(sub);

            if (notificationRepository != null && saved.getUser() != null) {
                Notification notif = new Notification();
                notif.setUser(saved.getUser());
                notif.setType("MEMBERSHIP_ACTIVATED");
                notif.setTitle("Membership Activated");
                notif.setMessage("Your membership tier is now active via payment confirmation.");
                notif.setLink("/membership");
                notif.setRead(false);
                notificationRepository.save(notif);
            }
            log.info("Activated membership subscription {} via Razorpay webhook.", sub.getId());
        }
    }

    private void processPaymentFailedEvent(JsonNode rootNode) {
        JsonNode paymentEntity = rootNode.path("payload").path("payment").path("entity");
        String orderId = paymentEntity.hasNonNull("order_id") ? paymentEntity.get("order_id").asText() : null;
        String reason = paymentEntity.hasNonNull("error_description") ? paymentEntity.get("error_description").asText() : "Payment failed";

        if (orderId == null) return;

        meetupPaymentRepository.findByProviderOrderId(orderId).ifPresent(p -> {
            if (p.getStatus() == MeetupPaymentStatus.PENDING) {
                p.setStatus(MeetupPaymentStatus.FAILED);
                p.setFailureReason(reason);
                meetupPaymentRepository.save(p);
                log.info("Marked Meetup payment for order {} as FAILED via webhook.", orderId);
            }
        });

        paymentRepository.findByProviderOrderId(orderId).ifPresent(p -> {
            if (p.getStatus() == PaymentStatus.PENDING) {
                p.setStatus(PaymentStatus.FAILED);
                paymentRepository.save(p);
                log.info("Marked membership payment for order {} as FAILED via webhook.", orderId);
            }
        });
    }

    private void processRefundEvent(JsonNode rootNode) {
        JsonNode refundEntity = rootNode.path("payload").path("refund").path("entity");
        String refundId = refundEntity.hasNonNull("id") ? refundEntity.get("id").asText() : null;
        String paymentId = refundEntity.hasNonNull("payment_id") ? refundEntity.get("payment_id").asText() : null;
        String status = refundEntity.hasNonNull("status") ? refundEntity.get("status").asText() : "SUCCESS";

        if (paymentId == null) return;

        meetupPaymentRepository.findByProviderPaymentId(paymentId).ifPresent(p -> {
            p.setStatus(MeetupPaymentStatus.REFUNDED);
            meetupPaymentRepository.save(p);
            log.info("Updated Meetup payment {} status to REFUNDED via webhook refund {}.", paymentId, refundId);
        });

        paymentRepository.findByProviderPaymentId(paymentId).ifPresent(p -> {
            p.setStatus(PaymentStatus.REFUNDED);
            p.setRefundStatus("processed".equalsIgnoreCase(status) ? "SUCCESS" : status);
            if (refundId != null) {
                p.setProviderRefundId(refundId);
            }
            paymentRepository.save(p);
            log.info("Updated membership payment {} status to REFUNDED via webhook refund {}.", paymentId, refundId);
        });
    }

    private void issueDigitalTickets(MeetupBooking booking) {
        List<MeetupTicket> tickets = new ArrayList<>();
        for (int i = 1; i <= booking.getQuantity(); i++) {
            MeetupTicket ticket = new MeetupTicket();
            ticket.setBooking(booking);
            ticket.setMeetup(booking.getMeetup());
            ticket.setTicketType(booking.getTicketType());
            ticket.setUser(booking.getUser());
            ticket.setAttendeeName(booking.getAttendeeName() != null ? booking.getAttendeeName() : booking.getUser().getFullName());
            ticket.setAttendeeEmail(booking.getAttendeeEmail() != null ? booking.getAttendeeEmail() : booking.getUser().getEmail());

            String ticketNum = "TKT-" + booking.getMeetup().getId() + "-" + System.currentTimeMillis() + "-" + UUID.randomUUID().toString().substring(0, 4).toUpperCase();
            ticket.setTicketNumber(ticketNum);
            ticket.setQrPayload("LETSMEET-PASS:" + ticketNum + ":" + UUID.randomUUID());
            ticket.setStatus(TicketStatus.VALID);
            tickets.add(ticketRepository.save(ticket));
        }
    }
}
