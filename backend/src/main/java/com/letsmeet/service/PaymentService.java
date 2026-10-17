package com.letsmeet.service;

import com.letsmeet.dto.response.PaymentResponse;
import com.letsmeet.entity.Payment;
import com.letsmeet.entity.Subscription;
import com.letsmeet.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.util.List;

/**
 * Payment lifecycle service.
 *
 * CRITICAL RULES:
 * - createPendingPayment()      → PENDING only, called on subscription creation
 * - submitCustomerReference()   → PENDING only, called by authenticated customer to record their payment ref
 * - verifyAndActivatePayment()  → PENDING→SUCCESS + ACTIVE subscription, called by ADMIN ONLY
 * - rejectPayment()             → PENDING→FAILED + CANCELLED subscription, called by ADMIN ONLY
 *
 * Customer endpoints must NEVER call verifyAndActivatePayment().
 */
public interface PaymentService {

    /**
     * Create a PENDING payment record linked to a subscription.
     * Status is always PENDING. No fake transaction IDs.
     */
    Payment createPendingPayment(User user, Subscription subscription, BigDecimal amount,
                                 String currency, String provider, String reference);

    /**
     * Customer submits their payment reference (bank ref, UPI ID, receipt no, etc.).
     * Validates ownership: customerId must match payment.user.id.
     * Payment status remains PENDING. Never sets SUCCESS or activates subscription.
     *
     * @throws org.springframework.security.access.AccessDeniedException if customerId != payment owner
     * @throws com.letsmeet.exception.BadRequestException if payment not in PENDING state
     */
    PaymentResponse submitCustomerReference(Long paymentId, String customerReference, Long customerId);

    /**
     * ADMIN ONLY. Verifies a payment, sets status to SUCCESS, activates subscription.
     * The transactionId must come from admin input (real external ref) — never auto-generated.
     * Logs the admin action.
     *
     * @throws com.letsmeet.exception.BadRequestException if payment not PENDING
     */
    PaymentResponse verifyAndActivatePayment(Long paymentId, String externalTransactionId, Long adminUserId);

    /**
     * ADMIN ONLY. Rejects a payment, sets FAILED, cancels subscription.
     */
    PaymentResponse rejectPayment(Long paymentId, String reason, Long adminUserId);

    /**
     * Creates a genuine Razorpay Order and pending payment record for a paid subscription.
     */
    Payment initiateMembershipOrder(User user, Subscription subscription, BigDecimal amount, String currency);

    /**
     * Member-facing payment verification using official Razorpay signature.
     */
    PaymentResponse verifyMembershipPayment(Long userId, Long paymentId, com.letsmeet.dto.request.VerifyPaymentRequest request);

    /**
     * ADMIN ONLY. Executes a real refund via Razorpay for a paid membership.
     */
    PaymentResponse refundPayment(Long paymentId, String reason, Long adminUserId);

    Payment getPaymentById(Long paymentId);

    List<PaymentResponse> getUserPayments(Long userId);

    List<PaymentResponse> getPendingPayments();

    Page<PaymentResponse> getAllPayments(Pageable pageable);

    /**
     * UPI QR Payment Flow: Create or fetch pending payment request.
     */
    com.letsmeet.dto.response.PaymentStatusResponse createPaymentRequest(Long userId, com.letsmeet.dto.request.CreatePaymentRequest request);

    /**
     * UPI QR Payment Flow: Retrieve payment status by unique reference ID.
     */
    com.letsmeet.dto.response.PaymentStatusResponse getPaymentStatus(String referenceId, Long userId);

    /**
     * UPI QR Payment Flow: Member marks payment as completed and submits customer UTR reference.
     */
    com.letsmeet.dto.response.PaymentStatusResponse confirmPaymentSubmitted(String referenceId, String customerReference, Long userId);

    /**
     * UPI QR Payment Flow: Admin verifies payment by reference ID and activates subscription.
     */
    com.letsmeet.dto.response.PaymentStatusResponse verifyPaymentByReference(String referenceId, String transactionId, Long adminUserId);
}
