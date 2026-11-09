package com.letsmeet.service.payment;

import com.phonepe.sdk.pg.Env;
import com.phonepe.sdk.pg.common.exception.PhonePeException;
import com.phonepe.sdk.pg.common.models.response.CallbackResponse;
import com.phonepe.sdk.pg.common.models.response.OrderStatusResponse;
import com.phonepe.sdk.pg.payments.v2.StandardCheckoutClient;
import com.phonepe.sdk.pg.payments.v2.models.request.StandardCheckoutPayRequest;
import com.phonepe.sdk.pg.payments.v2.models.response.StandardCheckoutPayResponse;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class PhonePePaymentGatewayService {

    private static final Logger log = LoggerFactory.getLogger(PhonePePaymentGatewayService.class);

    @Value("${app.phonepe.client-id:}")
    private String clientId;

    @Value("${app.phonepe.client-secret:}")
    private String clientSecret;

    @Value("${app.phonepe.client-version:1}")
    private Integer clientVersion;

    @Value("${app.phonepe.env:SANDBOX}")
    private String envName;

    @Value("${app.phonepe.webhook.username:}")
    private String webhookUsername;

    @Value("${app.phonepe.webhook.password:}")
    private String webhookPassword;

    @Value("${app.phonepe.redirect-url:https://letsmeet.tech/membership}")
    private String defaultRedirectUrl;

    private StandardCheckoutClient client;

    @PostConstruct
    public void init() {
        if (clientId != null && !clientId.trim().isEmpty() &&
            clientSecret != null && !clientSecret.trim().isEmpty()) {
            try {
                Env env = "PRODUCTION".equalsIgnoreCase(envName) ? Env.PRODUCTION : Env.SANDBOX;
                int version = (clientVersion != null && clientVersion > 0) ? clientVersion : 1;
                this.client = StandardCheckoutClient.getInstance(clientId.trim(), clientSecret.trim(), version, env);
                log.info("PhonePe Standard Checkout V2 client initialized successfully in {} mode (clientVersion={})",
                        env.name(), version);
            } catch (Exception e) {
                log.error("Failed to initialize PhonePe Standard Checkout V2 client: {}", e.getMessage(), e);
            }
        } else {
            log.info("PhonePe client credentials not configured. Set PHONEPE_CLIENT_ID and PHONEPE_CLIENT_SECRET to enable.");
        }
    }

    public boolean isConfigured() {
        return this.client != null;
    }

    public String getEnvName() {
        return envName;
    }

    public String getDefaultRedirectUrl() {
        return defaultRedirectUrl;
    }

    public String getWebhookUsername() {
        return webhookUsername;
    }

    /**
     * Create payment order on PhonePe Standard Checkout V2.
     *
     * @param merchantOrderId Unique merchant order reference ID
     * @param amountInPaise   Amount in paise (e.g. 49900 for ₹499.00)
     * @param redirectUrl     URL to return customer to after payment completion
     * @param message         Display message/description on checkout
     * @return StandardCheckoutPayResponse containing redirectUrl and PhonePe orderId
     */
    public StandardCheckoutPayResponse initiatePayment(String merchantOrderId, long amountInPaise, String redirectUrl, String message) {
        if (!isConfigured()) {
            throw new IllegalStateException("PhonePe Payment Gateway is not configured. Please supply PHONEPE_CLIENT_ID and PHONEPE_CLIENT_SECRET.");
        }

        String targetRedirectUrl = (redirectUrl != null && !redirectUrl.trim().isEmpty())
                ? redirectUrl.trim()
                : defaultRedirectUrl;

        StandardCheckoutPayRequest payRequest = StandardCheckoutPayRequest.builder()
                .merchantOrderId(merchantOrderId)
                .amount(amountInPaise)
                .redirectUrl(targetRedirectUrl)
                .message(message != null ? message : "Let's Meet Premium Membership")
                .build();

        log.info("Calling PhonePe Checkout V2 pay() for merchantOrderId={}, amountInPaise={}, redirectUrl={}",
                merchantOrderId, amountInPaise, targetRedirectUrl);

        try {
            StandardCheckoutPayResponse response = this.client.pay(payRequest);
            log.info("PhonePe pay() response received: orderId={}, state={}, redirectUrl={}",
                    response.getOrderId(), response.getState(), response.getRedirectUrl());
            return response;
        } catch (Exception e) {
            log.error("Error invoking PhonePe Standard Checkout pay(): {}", e.getMessage(), e);
            throw new RuntimeException("PhonePe payment initiation failed: " + e.getMessage(), e);
        }
    }

    /**
     * Check live Order Status directly from PhonePe API.
     *
     * @param merchantOrderId Merchant order ID used during checkout initiation
     * @return OrderStatusResponse from PhonePe
     */
    public OrderStatusResponse getOrderStatus(String merchantOrderId) {
        if (!isConfigured()) {
            throw new IllegalStateException("PhonePe Payment Gateway is not configured.");
        }
        log.info("Querying PhonePe getOrderStatus() for merchantOrderId={}", merchantOrderId);
        try {
            return this.client.getOrderStatus(merchantOrderId);
        } catch (Exception e) {
            log.error("Error querying PhonePe order status for {}: {}", merchantOrderId, e.getMessage(), e);
            throw new RuntimeException("Failed to verify PhonePe order status: " + e.getMessage(), e);
        }
    }

    /**
     * Validates and parses incoming Webhook / S2S callback using official SDK.
     *
     * @param authHeader  The 'Authorization' HTTP header from PhonePe
     * @param requestBody The raw JSON string payload received in request body
     * @return Parsed CallbackResponse
     */
    public CallbackResponse validateCallback(String authHeader, String requestBody) {
        if (!isConfigured()) {
            throw new IllegalStateException("PhonePe Payment Gateway is not configured.");
        }
        try {
            return this.client.validateCallback(webhookUsername, webhookPassword, authHeader, requestBody);
        } catch (PhonePeException pe) {
            log.error("PhonePe SDK callback validation failed: {}", pe.getMessage());
            throw pe;
        } catch (Exception e) {
            log.error("Error validating callback: {}", e.getMessage(), e);
            throw new RuntimeException("Webhook validation error: " + e.getMessage(), e);
        }
    }
}

