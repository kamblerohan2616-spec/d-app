package com.letsmeet.service.payment;

import com.letsmeet.exception.PaymentGatewayException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.net.http.HttpClient;
import java.nio.charset.StandardCharsets;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class DefaultRazorpayClientServiceTest {

    private static final String TEST_KEY_ID = "rzp_test_mockKey123";
    private static final String TEST_KEY_SECRET = "superSecretKeyMock123456";
    private static final String TEST_WEBHOOK_SECRET = "webhookSecretMock987654";

    private DefaultRazorpayClientService configuredService;
    private DefaultRazorpayClientService unconfiguredService;

    @BeforeEach
    void setUp() {
        configuredService = new DefaultRazorpayClientService(
                mock(HttpClient.class),
                new ObjectMapper(),
                TEST_KEY_ID,
                TEST_KEY_SECRET,
                TEST_WEBHOOK_SECRET,
                "https://api.razorpay.com/v1"
        );

        unconfiguredService = new DefaultRazorpayClientService(
                mock(HttpClient.class),
                new ObjectMapper(),
                "",
                "",
                "",
                "https://api.razorpay.com/v1"
        );
    }

    private String calculateHmac(String data, String secret) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] hash = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            StringBuilder hexString = new StringBuilder();
            for (byte b : hash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) hexString.append('0');
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    @Test
    @DisplayName("isConfigured: returns true when credentials present, false when absent")
    void isConfigured_Verification() {
        assertTrue(configuredService.isConfigured());
        assertEquals(TEST_KEY_ID, configuredService.getKeyId());

        assertFalse(unconfiguredService.isConfigured());
    }

    @Test
    @DisplayName("verifyPaymentSignature: succeeds for matching HMAC-SHA256")
    void verifyPaymentSignature_ValidSignature() {
        String orderId = "order_DA12345678";
        String paymentId = "pay_DA87654321";
        String payload = orderId + "|" + paymentId;
        String validSignature = calculateHmac(payload, TEST_KEY_SECRET);

        boolean result = configuredService.verifyPaymentSignature(orderId, paymentId, validSignature);
        assertTrue(result, "Valid HMAC-SHA256 signature must be verified as true");
    }

    @Test
    @DisplayName("verifyPaymentSignature: fails for invalid signature or tampered data")
    void verifyPaymentSignature_InvalidSignature() {
        String orderId = "order_DA12345678";
        String paymentId = "pay_DA87654321";

        assertFalse(configuredService.verifyPaymentSignature(orderId, paymentId, "invalid_hex_signature"));
        assertFalse(configuredService.verifyPaymentSignature(orderId, paymentId, ""));
        assertFalse(configuredService.verifyPaymentSignature(orderId, paymentId, null));
        assertFalse(configuredService.verifyPaymentSignature(null, paymentId, "some_signature"));
        assertFalse(configuredService.verifyPaymentSignature(orderId, null, "some_signature"));
    }

    @Test
    @DisplayName("verifyPaymentSignature: returns false when gateway is unconfigured")
    void verifyPaymentSignature_UnconfiguredFailsClosed() {
        assertFalse(unconfiguredService.verifyPaymentSignature("order_1", "pay_1", "sig_1"));
    }

    @Test
    @DisplayName("verifyWebhookSignature: succeeds for matching webhook HMAC-SHA256")
    void verifyWebhookSignature_ValidSignature() {
        String payload = "{\"event\":\"payment.captured\",\"payload\":{}}";
        String validSignature = calculateHmac(payload, TEST_WEBHOOK_SECRET);

        assertTrue(configuredService.verifyWebhookSignature(payload, validSignature));
    }

    @Test
    @DisplayName("verifyWebhookSignature: fails for invalid or null signature")
    void verifyWebhookSignature_InvalidSignature() {
        String payload = "{\"event\":\"payment.captured\"}";
        assertFalse(configuredService.verifyWebhookSignature(payload, "invalid_sig"));
        assertFalse(configuredService.verifyWebhookSignature(payload, null));
        assertFalse(configuredService.verifyWebhookSignature(payload, ""));
        assertFalse(configuredService.verifyWebhookSignature(null, "some_sig"));
    }

    @Test
    @DisplayName("verifyWebhookSignature: returns false when webhook secret is unconfigured")
    void verifyWebhookSignature_UnconfiguredFailsClosed() {
        assertFalse(unconfiguredService.verifyWebhookSignature("{}", "sig"));
    }

    @Test
    @DisplayName("fail-closed: unconfigured client rejects createOrder, fetchPayment, refundPayment")
    void unconfiguredClient_RejectsOperationsFailClosed() {
        assertThrows(PaymentGatewayException.class, () ->
                unconfiguredService.createOrder(new BigDecimal("100.00"), "INR", "RCP-1", null)
        );

        assertThrows(PaymentGatewayException.class, () ->
                unconfiguredService.fetchPayment("pay_123")
        );

        assertThrows(PaymentGatewayException.class, () ->
                unconfiguredService.createRefund("pay_123", new BigDecimal("50.00"), "Test reason", null)
        );
    }

    @Test
    @DisplayName("createOrder: rejects negative or zero amounts")
    void createOrder_RejectsInvalidAmount() {
        assertThrows(IllegalArgumentException.class, () ->
                configuredService.createOrder(BigDecimal.ZERO, "INR", "RCP-1", null)
        );

        assertThrows(IllegalArgumentException.class, () ->
                configuredService.createOrder(new BigDecimal("-10.00"), "INR", "RCP-1", null)
        );

        assertThrows(IllegalArgumentException.class, () ->
                configuredService.createOrder(null, "INR", "RCP-1", null)
        );
    }
}
