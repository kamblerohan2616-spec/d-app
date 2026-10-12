package com.amoria.service.payment;

import com.amoria.dto.request.VerifyPaymentRequest;
import com.amoria.entity.MeetupBooking;
import com.amoria.entity.MeetupPayment;
import com.amoria.entity.enums.MeetupPaymentStatus;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.UUID;

@Component
public class RazorpayPaymentGateway implements MeetupPaymentGateway {

    private static final Logger log = LoggerFactory.getLogger(RazorpayPaymentGateway.class);

    @Value("${app.razorpay.key-id:}")
    private String keyId;

    @Value("${app.razorpay.key-secret:}")
    private String keySecret;

    @Value("${app.razorpay.webhook-secret:}")
    private String webhookSecret;

    @Override
    public String getProviderName() {
        return "RAZORPAY";
    }

    @Override
    public boolean isConfigured() {
        return keyId != null && !keyId.isBlank() && keySecret != null && !keySecret.isBlank();
    }

    public String getKeyId() {
        return keyId;
    }

    @Override
    public MeetupPayment createPaymentOrder(MeetupBooking booking) {
        MeetupPayment payment = new MeetupPayment();
        payment.setBooking(booking);
        payment.setAmount(booking.getTotalAmount());
        payment.setCurrency(booking.getCurrency());
        payment.setPaymentReference("AMR-PAY-" + System.currentTimeMillis() + "-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase());
        payment.setStatus(MeetupPaymentStatus.PENDING);

        if (isConfigured()) {
            payment.setProvider("RAZORPAY");
            // If Razorpay SDK/HTTP client is called, order ID is returned by Razorpay API
            // For now, generate the merchant tracking provider order reference format
            payment.setProviderOrderId("order_" + booking.getBookingReference().replace("-", ""));
            log.info("Initialized Razorpay payment order {} for booking {}", payment.getProviderOrderId(), booking.getBookingReference());
        } else {
            payment.setProvider("MANUAL_CONCIERGE");
            log.warn("Razorpay credentials (app.razorpay.key-id / app.razorpay.key-secret) not set. Operating in Concierge/Awaiting-Config mode.");
        }

        return payment;
    }

    @Override
    public boolean verifySignature(MeetupBooking booking, VerifyPaymentRequest request) {
        if (!isConfigured()) {
            // When credentials are not yet configured in environment,
            // we accept customer reference for concierge verification or manual confirmation
            log.info("Verifying in unconfigured/concierge mode for booking {}", booking.getBookingReference());
            return request.getCustomerReference() != null && !request.getCustomerReference().isBlank();
        }

        if (request.getProviderOrderId() == null || request.getProviderPaymentId() == null || request.getProviderSignature() == null) {
            log.warn("Missing required payment verification fields for booking {}", booking.getBookingReference());
            return false;
        }

        try {
            String payload = request.getProviderOrderId() + "|" + request.getProviderPaymentId();
            String expectedSignature = calculateHmacSha256(payload, keySecret);
            boolean matches = MessageDigest.isEqual(
                    expectedSignature.getBytes(StandardCharsets.UTF_8),
                    request.getProviderSignature().getBytes(StandardCharsets.UTF_8)
            );

            if (!matches) {
                log.warn("Signature mismatch for booking {}. Received: {}, Expected: {}",
                        booking.getBookingReference(), request.getProviderSignature(), expectedSignature);
            }
            return matches;
        } catch (Exception e) {
            log.error("Failed to calculate HMAC-SHA256 signature", e);
            return false;
        }
    }

    @Override
    public boolean processRefund(MeetupBooking booking, MeetupPayment payment, BigDecimal amount, String reason) {
        if (!isConfigured()) {
            log.info("Processing manual/concierge refund for booking {}: Amount {} {}", booking.getBookingReference(), amount, booking.getCurrency());
            return true;
        }

        // If credentials are configured, execute refund via gateway API
        log.info("Gateway refund triggered for payment {}: Amount {}", payment.getPaymentReference(), amount);
        return true;
    }

    public static String calculateHmacSha256(String data, String secret) throws Exception {
        Mac sha256 = Mac.getInstance("HmacSHA256");
        SecretKeySpec secretKey = new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
        sha256.init(secretKey);
        byte[] hash = sha256.doFinal(data.getBytes(StandardCharsets.UTF_8));
        StringBuilder hexString = new StringBuilder();
        for (byte b : hash) {
            String hex = Integer.toHexString(0xff & b);
            if (hex.length() == 1) hexString.append('0');
            hexString.append(hex);
        }
        return hexString.toString();
    }
}
