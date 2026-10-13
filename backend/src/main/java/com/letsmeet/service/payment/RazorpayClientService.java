package com.letsmeet.service.payment;

import java.math.BigDecimal;
import java.util.Map;

public interface RazorpayClientService {

    boolean isConfigured();

    String getKeyId();

    /**
     * Creates a genuine Razorpay Order via POST /v1/orders
     *
     * @param amount  Authorized price on backend (in major currency units, e.g. INR 49.00)
     * @param currency Currency code, e.g. "INR"
     * @param receipt  Unique internal receipt identifier
     * @param notes    Metadata notes (product, userId, reference)
     * @return Real Razorpay order details including provider order ID
     */
    RazorpayOrderResponse createOrder(BigDecimal amount, String currency, String receipt, Map<String, String> notes);

    /**
     * Fetches captured payment details directly from Razorpay GET /v1/payments/{payment_id}
     */
    RazorpayPaymentDetails fetchPayment(String paymentId);

    /**
     * Initiates a genuine refund via Razorpay POST /v1/payments/{payment_id}/refund
     */
    RazorpayRefundResponse createRefund(String paymentId, BigDecimal amount, String reason, Map<String, String> notes);

    /**
     * Verifies payment HMAC-SHA256 signature using Razorpay specification:
     * HMAC-SHA256(order_id + "|" + payment_id, key_secret)
     */
    boolean verifyPaymentSignature(String orderId, String paymentId, String signature);

    /**
     * Verifies raw webhook body HMAC-SHA256 signature using Razorpay specification:
     * HMAC-SHA256(raw_body, webhook_secret)
     */
    boolean verifyWebhookSignature(String rawBody, String signature);
}
