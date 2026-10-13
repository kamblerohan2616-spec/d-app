package com.letsmeet.service.payment;

import com.letsmeet.exception.PaymentGatewayException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.io.IOException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.*;

@Service
public class DefaultRazorpayClientService implements RazorpayClientService {

    private static final Logger log = LoggerFactory.getLogger(DefaultRazorpayClientService.class);
    private static final String DEFAULT_BASE_URL = "https://api.razorpay.com/v1";

    @Value("${app.razorpay.key-id:}")
    private String keyId;

    @Value("${app.razorpay.key-secret:}")
    private String keySecret;

    @Value("${app.razorpay.webhook-secret:}")
    private String webhookSecret;

    @Value("${app.razorpay.api-base-url:https://api.razorpay.com/v1}")
    private String baseUrl = DEFAULT_BASE_URL;

    private final HttpClient httpClient;
    private final ObjectMapper objectMapper;

    public DefaultRazorpayClientService() {
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(5))
                .build();
        this.objectMapper = new ObjectMapper();
    }

    // Constructor for testing / customization
    public DefaultRazorpayClientService(HttpClient httpClient, ObjectMapper objectMapper,
                                        String keyId, String keySecret, String webhookSecret, String baseUrl) {
        this.httpClient = httpClient != null ? httpClient : HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();
        this.objectMapper = objectMapper != null ? objectMapper : new ObjectMapper();
        this.keyId = keyId;
        this.keySecret = keySecret;
        this.webhookSecret = webhookSecret;
        this.baseUrl = (baseUrl != null && !baseUrl.isBlank()) ? baseUrl : DEFAULT_BASE_URL;
    }

    @Override
    public boolean isConfigured() {
        return keyId != null && !keyId.isBlank() && keySecret != null && !keySecret.isBlank();
    }

    @Override
    public String getKeyId() {
        return keyId;
    }

    @Override
    public RazorpayOrderResponse createOrder(BigDecimal amount, String currency, String receipt, Map<String, String> notes) {
        if (!isConfigured()) {
            log.error("Razorpay order creation rejected: Gateway credentials are not configured.");
            throw new PaymentGatewayException("Payment gateway is temporarily unavailable. Please try again later.");
        }

        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Payable amount must be greater than zero.");
        }

        long amountInSubunits = amount.multiply(BigDecimal.valueOf(100))
                .setScale(0, RoundingMode.HALF_UP)
                .longValue();

        String curr = (currency != null && !currency.isBlank()) ? currency.toUpperCase() : "INR";

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("amount", amountInSubunits);
        payload.put("currency", curr);
        if (receipt != null && !receipt.isBlank()) {
            payload.put("receipt", receipt);
        }
        if (notes != null && !notes.isEmpty()) {
            payload.put("notes", notes);
        }

        try {
            String jsonBody = objectMapper.writeValueAsString(payload);
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(baseUrl + "/orders"))
                    .timeout(Duration.ofSeconds(10))
                    .header("Authorization", getBasicAuthHeader())
                    .header("Content-Type", "application/json")
                    .header("Accept", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(jsonBody, StandardCharsets.UTF_8))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));

            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                RazorpayOrderResponse order = objectMapper.readValue(response.body(), RazorpayOrderResponse.class);
                log.info("Successfully created genuine Razorpay order: {} for receipt {}", order.getId(), receipt);
                return order;
            } else {
                handleApiError("createOrder", response.statusCode(), response.body());
                return null; // unreachable due to exception
            }
        } catch (IOException | InterruptedException e) {
            if (e instanceof InterruptedException) {
                Thread.currentThread().interrupt();
            }
            log.error("Network failure while communicating with Razorpay Orders API: {}", e.getMessage());
            throw new PaymentGatewayException("Failed to initiate payment order with provider due to a network error.");
        }
    }

    @Override
    public RazorpayPaymentDetails fetchPayment(String paymentId) {
        if (!isConfigured()) {
            log.error("Razorpay payment fetch rejected: Gateway credentials are not configured.");
            throw new PaymentGatewayException("Payment gateway is temporarily unavailable. Please try again later.");
        }

        if (paymentId == null || paymentId.isBlank()) {
            throw new IllegalArgumentException("Payment ID must not be blank.");
        }

        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(baseUrl + "/payments/" + paymentId.trim()))
                    .timeout(Duration.ofSeconds(10))
                    .header("Authorization", getBasicAuthHeader())
                    .header("Accept", "application/json")
                    .GET()
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));

            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                return objectMapper.readValue(response.body(), RazorpayPaymentDetails.class);
            } else {
                handleApiError("fetchPayment", response.statusCode(), response.body());
                return null;
            }
        } catch (IOException | InterruptedException e) {
            if (e instanceof InterruptedException) {
                Thread.currentThread().interrupt();
            }
            log.error("Network failure while fetching Razorpay payment {}: {}", paymentId, e.getMessage());
            throw new PaymentGatewayException("Failed to verify payment with provider due to a network error.");
        }
    }

    @Override
    public RazorpayRefundResponse createRefund(String paymentId, BigDecimal amount, String reason, Map<String, String> notes) {
        if (!isConfigured()) {
            log.error("Razorpay refund rejected: Gateway credentials are not configured.");
            throw new PaymentGatewayException("Payment gateway is temporarily unavailable. Please try again later.");
        }

        if (paymentId == null || paymentId.isBlank()) {
            throw new IllegalArgumentException("Provider payment ID is required for refund processing.");
        }

        Map<String, Object> payload = new LinkedHashMap<>();
        if (amount != null && amount.compareTo(BigDecimal.ZERO) > 0) {
            long amountInSubunits = amount.multiply(BigDecimal.valueOf(100))
                    .setScale(0, RoundingMode.HALF_UP)
                    .longValue();
            payload.put("amount", amountInSubunits);
        }

        Map<String, String> refundNotes = new LinkedHashMap<>();
        if (notes != null) {
            refundNotes.putAll(notes);
        }
        if (reason != null && !reason.isBlank()) {
            refundNotes.put("reason", reason.length() > 250 ? reason.substring(0, 250) : reason);
        }
        if (!refundNotes.isEmpty()) {
            payload.put("notes", refundNotes);
        }

        try {
            String jsonBody = objectMapper.writeValueAsString(payload);
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(baseUrl + "/payments/" + paymentId.trim() + "/refund"))
                    .timeout(Duration.ofSeconds(10))
                    .header("Authorization", getBasicAuthHeader())
                    .header("Content-Type", "application/json")
                    .header("Accept", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(jsonBody, StandardCharsets.UTF_8))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));

            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                RazorpayRefundResponse refund = objectMapper.readValue(response.body(), RazorpayRefundResponse.class);
                log.info("Successfully executed Razorpay refund {} for payment {}", refund.getId(), paymentId);
                return refund;
            } else {
                handleApiError("createRefund", response.statusCode(), response.body());
                return null;
            }
        } catch (IOException | InterruptedException e) {
            if (e instanceof InterruptedException) {
                Thread.currentThread().interrupt();
            }
            log.error("Network failure while executing Razorpay refund for payment {}: {}", paymentId, e.getMessage());
            throw new PaymentGatewayException("Failed to process refund with provider due to a network error.");
        }
    }

    @Override
    public boolean verifyPaymentSignature(String orderId, String paymentId, String signature) {
        if (!isConfigured()) {
            log.warn("Payment signature check failed: Razorpay credentials are not configured.");
            return false;
        }

        if (orderId == null || orderId.isBlank() || paymentId == null || paymentId.isBlank() || signature == null || signature.isBlank()) {
            log.warn("Payment signature check failed: Missing orderId, paymentId, or signature.");
            return false;
        }

        try {
            String payload = orderId.trim() + "|" + paymentId.trim();
            String expectedSignature = calculateHmacSha256(payload, keySecret.trim());
            return MessageDigest.isEqual(
                    expectedSignature.getBytes(StandardCharsets.UTF_8),
                    signature.trim().getBytes(StandardCharsets.UTF_8)
            );
        } catch (Exception e) {
            log.error("Error calculating HMAC-SHA256 signature for payment verification", e);
            return false;
        }
    }

    @Override
    public boolean verifyWebhookSignature(String rawBody, String signature) {
        if (webhookSecret == null || webhookSecret.isBlank()) {
            log.warn("Webhook signature check failed: Webhook secret is not configured.");
            return false;
        }

        if (rawBody == null || signature == null || signature.isBlank()) {
            log.warn("Webhook signature check failed: Empty payload or signature header.");
            return false;
        }

        try {
            String expectedSignature = calculateHmacSha256(rawBody, webhookSecret.trim());
            return MessageDigest.isEqual(
                    expectedSignature.getBytes(StandardCharsets.UTF_8),
                    signature.trim().getBytes(StandardCharsets.UTF_8)
            );
        } catch (Exception e) {
            log.error("Error calculating HMAC-SHA256 signature for webhook verification", e);
            return false;
        }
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

    private String getBasicAuthHeader() {
        String auth = keyId.trim() + ":" + keySecret.trim();
        return "Basic " + Base64.getEncoder().encodeToString(auth.getBytes(StandardCharsets.UTF_8));
    }

    private void handleApiError(String action, int statusCode, String responseBody) {
        String description = "Provider returned status " + statusCode;
        try {
            Map<String, Object> map = objectMapper.readValue(responseBody, new TypeReference<>() {});
            if (map.containsKey("error") && map.get("error") instanceof Map<?, ?> errMap) {
                Object desc = errMap.get("description");
                if (desc != null) {
                    description = desc.toString();
                }
            }
        } catch (Exception ignored) {
            // fallback description
        }

        log.error("Razorpay API error in {}: status={}, reason={}", action, statusCode, description);
        throw new PaymentGatewayException("Payment gateway error: " + description);
    }
}
