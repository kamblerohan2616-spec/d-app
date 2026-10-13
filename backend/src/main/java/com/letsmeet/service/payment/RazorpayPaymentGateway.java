package com.letsmeet.service.payment;

import com.letsmeet.dto.request.VerifyPaymentRequest;
import com.letsmeet.entity.MeetupBooking;
import com.letsmeet.entity.MeetupPayment;
import com.letsmeet.entity.enums.MeetupPaymentStatus;
import com.letsmeet.exception.PaymentGatewayException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

@Component
public class RazorpayPaymentGateway implements MeetupPaymentGateway {

    private static final Logger log = LoggerFactory.getLogger(RazorpayPaymentGateway.class);

    private final RazorpayClientService razorpayClientService;

    public RazorpayPaymentGateway(RazorpayClientService razorpayClientService) {
        this.razorpayClientService = razorpayClientService;
    }

    @Override
    public String getProviderName() {
        return "RAZORPAY";
    }

    @Override
    public boolean isConfigured() {
        return razorpayClientService != null && razorpayClientService.isConfigured();
    }

    public String getKeyId() {
        return razorpayClientService != null ? razorpayClientService.getKeyId() : null;
    }

    @Override
    public MeetupPayment createPaymentOrder(MeetupBooking booking) {
        if (!isConfigured()) {
            log.error("Cannot create payment order for booking {}: Gateway credentials missing", booking.getBookingReference());
            throw new PaymentGatewayException("Payment gateway is temporarily unavailable. Please try again later.");
        }

        String paymentRef = "AMR-PAY-" + System.currentTimeMillis() + "-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();

        Map<String, String> notes = new LinkedHashMap<>();
        notes.put("bookingReference", booking.getBookingReference());
        notes.put("meetupId", String.valueOf(booking.getMeetup().getId()));
        notes.put("userId", String.valueOf(booking.getUser().getId()));
        if (booking.getAttendeeEmail() != null) {
            notes.put("attendeeEmail", booking.getAttendeeEmail());
        }
        notes.put("quantity", String.valueOf(booking.getQuantity()));

        // Call genuine Razorpay API to generate the official provider order
        RazorpayOrderResponse orderResponse = razorpayClientService.createOrder(
                booking.getTotalAmount(),
                booking.getCurrency(),
                paymentRef,
                notes
        );

        MeetupPayment payment = new MeetupPayment();
        payment.setBooking(booking);
        payment.setAmount(booking.getTotalAmount());
        payment.setCurrency(booking.getCurrency());
        payment.setPaymentReference(paymentRef);
        payment.setProvider("RAZORPAY");
        payment.setProviderOrderId(orderResponse.getId());
        payment.setStatus(MeetupPaymentStatus.PENDING);

        log.info("Initialized real Razorpay payment order {} for booking {}", orderResponse.getId(), booking.getBookingReference());
        return payment;
    }

    @Override
    public boolean verifySignature(MeetupBooking booking, VerifyPaymentRequest request) {
        if (!isConfigured()) {
            log.warn("Payment verification failed: Razorpay gateway is not configured.");
            return false;
        }

        if (request == null || request.getProviderOrderId() == null || request.getProviderPaymentId() == null || request.getProviderSignature() == null) {
            log.warn("Missing required payment verification fields for booking {}", booking.getBookingReference());
            return false;
        }

        // Verify cryptographic HMAC-SHA256 signature
        boolean signatureValid = razorpayClientService.verifyPaymentSignature(
                request.getProviderOrderId(),
                request.getProviderPaymentId(),
                request.getProviderSignature()
        );

        if (!signatureValid) {
            log.warn("Cryptographic signature mismatch for booking {}", booking.getBookingReference());
            return false;
        }

        // Reconcile and verify with provider API
        try {
            RazorpayPaymentDetails paymentDetails = razorpayClientService.fetchPayment(request.getProviderPaymentId());
            if (paymentDetails == null) {
                log.warn("Payment details not found at provider for ID {}", request.getProviderPaymentId());
                return false;
            }

            // Verify order ID match
            if (!request.getProviderOrderId().equals(paymentDetails.getOrderId())) {
                log.warn("Payment order mismatch. Expected: {}, Provider: {}", request.getProviderOrderId(), paymentDetails.getOrderId());
                return false;
            }

            // Verify payment status (captured or authorized)
            String status = paymentDetails.getStatus();
            boolean isCaptured = Boolean.TRUE.equals(paymentDetails.getCaptured()) || "captured".equalsIgnoreCase(status) || "authorized".equalsIgnoreCase(status);
            if (!isCaptured) {
                log.warn("Payment not captured or authorized for ID {}. Status: {}", request.getProviderPaymentId(), status);
                return false;
            }

            // Verify amount in smallest units
            long expectedSubunits = booking.getTotalAmount().multiply(BigDecimal.valueOf(100)).longValue();
            if (paymentDetails.getAmount() == null || paymentDetails.getAmount() < expectedSubunits) {
                log.warn("Payment amount mismatch for ID {}. Expected: {}, Paid: {}",
                        request.getProviderPaymentId(), expectedSubunits, paymentDetails.getAmount());
                return false;
            }

            return true;
        } catch (Exception e) {
            log.error("Failed to verify payment with Razorpay API for booking {}: {}", booking.getBookingReference(), e.getMessage());
            return false;
        }
    }

    @Override
    public boolean processRefund(MeetupBooking booking, MeetupPayment payment, BigDecimal amount, String reason) {
        if (!isConfigured()) {
            log.error("Refund processing failed: Gateway is not configured.");
            throw new PaymentGatewayException("Payment gateway is temporarily unavailable. Please try again later.");
        }

        if (payment == null || payment.getProviderPaymentId() == null || payment.getProviderPaymentId().isBlank()) {
            log.error("Refund failed: Missing provider payment ID for booking {}", booking.getBookingReference());
            throw new PaymentGatewayException("Cannot refund payment: Provider payment ID is missing.");
        }

        Map<String, String> notes = Map.of(
                "bookingReference", booking.getBookingReference(),
                "meetupId", String.valueOf(booking.getMeetup().getId())
        );

        // Execute real refund via Razorpay API
        RazorpayRefundResponse refund = razorpayClientService.createRefund(
                payment.getProviderPaymentId(),
                amount,
                reason,
                notes
        );

        return refund != null && ("processed".equalsIgnoreCase(refund.getStatus()) || "pending".equalsIgnoreCase(refund.getStatus()));
    }
}
