package com.amoria.service;

import com.amoria.dto.response.PaymentResponse;
import com.amoria.entity.AuditLog;
import com.amoria.entity.Payment;
import com.amoria.entity.Subscription;
import com.amoria.entity.User;
import com.amoria.entity.enums.PaymentStatus;
import com.amoria.entity.enums.Severity;
import com.amoria.exception.BadRequestException;
import com.amoria.exception.ResourceNotFoundException;
import com.amoria.repository.AuditLogRepository;
import com.amoria.entity.Notification;
import com.amoria.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import com.amoria.repository.PaymentRepository;
import com.amoria.repository.SubscriptionRepository;
import com.amoria.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class DefaultPaymentService implements PaymentService {

    private final PaymentRepository paymentRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final UserRepository userRepository;
    private final AuditLogRepository auditLogRepository;
    @Autowired(required = false)
    private NotificationRepository notificationRepository;
    @Autowired(required = false)
    private com.amoria.service.payment.RazorpayClientService razorpayClientService;

    public DefaultPaymentService(PaymentRepository paymentRepository,
                                 SubscriptionRepository subscriptionRepository,
                                 UserRepository userRepository,
                                 AuditLogRepository auditLogRepository) {
        this.paymentRepository = paymentRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.userRepository = userRepository;
        this.auditLogRepository = auditLogRepository;
    }

    @Autowired
    public DefaultPaymentService(PaymentRepository paymentRepository,
                                 SubscriptionRepository subscriptionRepository,
                                 UserRepository userRepository,
                                 AuditLogRepository auditLogRepository,
                                 @Autowired(required = false) com.amoria.service.payment.RazorpayClientService razorpayClientService) {
        this.paymentRepository = paymentRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.userRepository = userRepository;
        this.auditLogRepository = auditLogRepository;
        this.razorpayClientService = razorpayClientService;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // CREATION — Called when customer subscribes to a paid plan
    // ─────────────────────────────────────────────────────────────────────────

    @Override
    @Transactional
    public Payment createPendingPayment(User user, Subscription subscription, BigDecimal amount,
                                        String currency, String provider, String reference) {
        Payment payment = new Payment(user, subscription, amount, currency, PaymentStatus.PENDING);
        payment.setProvider(provider != null && !provider.isBlank() ? provider : "MANUAL_CONCIERGE_VERIFICATION");
        // DO NOT set transactionId here — that is admin-only upon verification.
        // If a reference was supplied by the system (not admin), store it as customerReference.
        if (reference != null && !reference.isBlank()) {
            payment.setCustomerReference(reference);
        }
        // transactionId remains null until admin verifies.
        return paymentRepository.save(payment);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // CUSTOMER REFERENCE SUBMISSION — Customer-only, no status change
    // ─────────────────────────────────────────────────────────────────────────

    @Override
    @Transactional
    public PaymentResponse submitCustomerReference(Long paymentId, String customerReference, Long customerId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found: " + paymentId));

        // IDOR protection: customer can only update their own payment
        if (!payment.getUser().getId().equals(customerId)) {
            throw new AccessDeniedException("You are not authorized to update this payment.");
        }

        // Only PENDING payments can accept a reference submission
        if (payment.getStatus() != PaymentStatus.PENDING) {
            throw new BadRequestException("Only pending payments can accept a reference. Current status: " + payment.getStatus());
        }

        // Store the customer reference — this does NOT verify the payment.
        // Status remains PENDING. Admin must verify separately.
        if (customerReference != null && !customerReference.isBlank()) {
            payment.setCustomerReference(customerReference.trim());
        }

        // Payment status MUST remain PENDING — do not touch it here.
        Payment saved = paymentRepository.save(payment);
        return mapToPaymentResponse(saved);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // ADMIN VERIFICATION — ADMIN ONLY, transitions PENDING→SUCCESS+ACTIVE
    // ─────────────────────────────────────────────────────────────────────────

    @Override
    @Transactional
    public PaymentResponse verifyAndActivatePayment(Long paymentId, String externalTransactionId, Long adminUserId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found: " + paymentId));

        if (payment.getStatus() != PaymentStatus.PENDING) {
            throw new BadRequestException("Only pending payments can be verified. Current status: " + payment.getStatus());
        }

        // Transition to SUCCESS
        payment.setStatus(PaymentStatus.SUCCESS);

        // transactionId is the real external reference provided by the admin.
        // We do NOT generate fake IDs. If admin didn't supply one, leave it null.
        if (externalTransactionId != null && !externalTransactionId.isBlank()) {
            payment.setTransactionId(externalTransactionId.trim());
        }
        payment.setCompletedAt(LocalDateTime.now());
        Payment savedPayment = paymentRepository.save(payment);

        // Activate the linked subscription
        Subscription sub = payment.getSubscription();
        if (sub != null) {
            // Cancel any previously active subscription for this user
            subscriptionRepository.findActiveSubscription(payment.getUser().getId(), LocalDateTime.now())
                    .ifPresent(active -> {
                        if (!active.getId().equals(sub.getId())) {
                            active.setStatus("CANCELLED");
                            subscriptionRepository.save(active);
                        }
                    });

            sub.setStatus("ACTIVE");
            sub.setCurrentPeriodStart(LocalDateTime.now());
            subscriptionRepository.save(sub);
        }

        // Audit log
        User admin = userRepository.findById(adminUserId).orElse(null);
        String txnInfo = externalTransactionId != null && !externalTransactionId.isBlank()
                ? "Txn: " + externalTransactionId
                : "No external txn ID provided";
        auditLogRepository.save(new AuditLog(admin, "PAYMENT_VERIFIED", "Payment",
                savedPayment.getId(), "Payment verified and subscription activated. " + txnInfo, Severity.HIGH));

        if (notificationRepository != null && savedPayment.getUser() != null) {
            Notification notif = new Notification();
            notif.setUser(savedPayment.getUser());
            notif.setType("MEMBERSHIP_ACTIVATED");
            notif.setTitle("Membership Activated");
            notif.setMessage("Your membership payment was verified by concierge. Your premium tier features are now unlocked.");
            notif.setLink("/membership");
            notif.setRead(false);
            notificationRepository.save(notif);
        }

        return mapToPaymentResponse(savedPayment);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // ADMIN REJECTION — ADMIN ONLY, transitions PENDING→FAILED+CANCELLED
    // ─────────────────────────────────────────────────────────────────────────

    @Override
    @Transactional
    public PaymentResponse rejectPayment(Long paymentId, String reason, Long adminUserId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found: " + paymentId));

        if (payment.getStatus() != PaymentStatus.PENDING) {
            throw new BadRequestException("Only pending payments can be rejected. Current status: " + payment.getStatus());
        }

        payment.setStatus(PaymentStatus.FAILED);
        Payment savedPayment = paymentRepository.save(payment);

        Subscription sub = payment.getSubscription();
        if (sub != null) {
            sub.setStatus("CANCELLED");
            subscriptionRepository.save(sub);
        }

        User admin = userRepository.findById(adminUserId).orElse(null);
        auditLogRepository.save(new AuditLog(admin, "PAYMENT_REJECTED", "Payment",
                savedPayment.getId(), "Payment rejected. Reason: " + reason, Severity.MEDIUM));

        return mapToPaymentResponse(savedPayment);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // QUERIES
    // ─────────────────────────────────────────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public List<PaymentResponse> getUserPayments(Long userId) {
        List<Payment> payments = paymentRepository.findByUserIdOrderByCreatedAtDesc(userId);
        List<PaymentResponse> responses = new ArrayList<>();
        for (Payment p : payments) {
            responses.add(mapToPaymentResponse(p));
        }
        return responses;
    }

    @Override
    @Transactional(readOnly = true)
    public List<PaymentResponse> getPendingPayments() {
        List<Payment> payments = paymentRepository.findAll();
        List<PaymentResponse> responses = new ArrayList<>();
        for (Payment p : payments) {
            if (p.getStatus() == PaymentStatus.PENDING) {
                responses.add(mapToPaymentResponse(p));
            }
        }
        return responses;
    }

    @Override
    @Transactional(readOnly = true)
    public Page<PaymentResponse> getAllPayments(Pageable pageable) {
        return paymentRepository.findAll(pageable).map(this::mapToPaymentResponse);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // RAZORPAY ORDER INITIATION FOR MEMBERSHIP
    // ─────────────────────────────────────────────────────────────────────────

    @Override
    @Transactional
    public Payment initiateMembershipOrder(User user, Subscription subscription, BigDecimal amount, String currency) {
        if (razorpayClientService == null || !razorpayClientService.isConfigured()) {
            throw new com.amoria.exception.PaymentGatewayException("Payment gateway is temporarily unavailable. Razorpay credentials are not configured.");
        }

        String curr = (currency != null && !currency.isBlank()) ? currency : "INR";
        String receipt = "AMR-SUB-" + System.currentTimeMillis() + "-" + java.util.UUID.randomUUID().toString().substring(0, 6).toUpperCase();

        java.util.Map<String, String> notes = new java.util.LinkedHashMap<>();
        notes.put("subscriptionId", String.valueOf(subscription.getId()));
        notes.put("userId", String.valueOf(user.getId()));
        if (subscription.getPlan() != null) {
            notes.put("planCode", subscription.getPlan().getCode());
        }

        com.amoria.service.payment.RazorpayOrderResponse order = razorpayClientService.createOrder(amount, curr, receipt, notes);

        Payment payment = new Payment(user, subscription, amount, curr, PaymentStatus.PENDING);
        payment.setProvider("RAZORPAY");
        payment.setProviderOrderId(order.getId());
        payment.setCustomerReference(receipt);

        return paymentRepository.save(payment);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // VERIFICATION — SECURE RAZORPAY VERIFICATION FOR MEMBERSHIP
    // ─────────────────────────────────────────────────────────────────────────

    @Override
    @Transactional
    public PaymentResponse verifyMembershipPayment(Long userId, Long paymentId, com.amoria.dto.request.VerifyPaymentRequest request) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found: " + paymentId));

        // IDOR check: only payment owner can verify
        if (!payment.getUser().getId().equals(userId)) {
            throw new AccessDeniedException("You are not authorized to verify this payment.");
        }

        // Idempotency: if already SUCCESS, return immediately
        if (payment.getStatus() == PaymentStatus.SUCCESS) {
            return mapToPaymentResponse(payment);
        }

        if (payment.getStatus() != PaymentStatus.PENDING) {
            throw new BadRequestException("Payment is not pending verification. Current status: " + payment.getStatus());
        }

        if (razorpayClientService == null || !razorpayClientService.isConfigured()) {
            throw new com.amoria.exception.PaymentGatewayException("Payment gateway is temporarily unavailable.");
        }

        if (request == null || request.getProviderOrderId() == null || request.getProviderPaymentId() == null || request.getProviderSignature() == null) {
            throw new BadRequestException("Missing required Razorpay payment verification credentials.");
        }

        // Check provider order ID matches expected order
        if (payment.getProviderOrderId() != null && !payment.getProviderOrderId().equals(request.getProviderOrderId())) {
            throw new BadRequestException("Provider order mismatch.");
        }

        // 1. Verify HMAC signature
        boolean signatureValid = razorpayClientService.verifyPaymentSignature(
                request.getProviderOrderId(),
                request.getProviderPaymentId(),
                request.getProviderSignature()
        );
        if (!signatureValid) {
            throw new BadRequestException("Payment signature verification failed.");
        }

        // 2. Verify with Razorpay API (captured status and amount)
        try {
            com.amoria.service.payment.RazorpayPaymentDetails paymentDetails = razorpayClientService.fetchPayment(request.getProviderPaymentId());
            if (paymentDetails == null) {
                throw new BadRequestException("Payment record could not be located with provider.");
            }

            if (!request.getProviderOrderId().equals(paymentDetails.getOrderId())) {
                throw new BadRequestException("Payment does not belong to the expected provider order.");
            }

            String payStatus = paymentDetails.getStatus();
            boolean isCaptured = Boolean.TRUE.equals(paymentDetails.getCaptured())
                    || "captured".equalsIgnoreCase(payStatus)
                    || "authorized".equalsIgnoreCase(payStatus);
            if (!isCaptured) {
                throw new BadRequestException("Payment has not been captured or authorized by provider. Status: " + payStatus);
            }

            long expectedSubunits = payment.getAmount().multiply(BigDecimal.valueOf(100)).longValue();
            if (paymentDetails.getAmount() == null || paymentDetails.getAmount() < expectedSubunits) {
                throw new BadRequestException("Captured payment amount does not match payable total.");
            }
        } catch (BadRequestException e) {
            throw e;
        } catch (Exception e) {
            throw new com.amoria.exception.PaymentGatewayException("Failed to confirm payment status with provider: " + e.getMessage());
        }

        // Transition payment to SUCCESS
        payment.setStatus(PaymentStatus.SUCCESS);
        payment.setProvider("RAZORPAY");
        payment.setProviderOrderId(request.getProviderOrderId());
        payment.setProviderPaymentId(request.getProviderPaymentId());
        payment.setProviderSignature(request.getProviderSignature());
        payment.setTransactionId(request.getProviderPaymentId());
        payment.setCompletedAt(LocalDateTime.now());
        Payment savedPayment = paymentRepository.save(payment);

        // Activate linked subscription
        Subscription sub = payment.getSubscription();
        if (sub != null) {
            subscriptionRepository.findActiveSubscription(payment.getUser().getId(), LocalDateTime.now())
                    .ifPresent(active -> {
                        if (!active.getId().equals(sub.getId())) {
                            active.setStatus("CANCELLED");
                            subscriptionRepository.save(active);
                        }
                    });

            sub.setStatus("ACTIVE");
            sub.setCurrentPeriodStart(LocalDateTime.now());
            subscriptionRepository.save(sub);
        }

        // Audit log
        auditLogRepository.save(new AuditLog(payment.getUser(), "MEMBERSHIP_PAYMENT_VERIFIED", "Payment",
                savedPayment.getId(), "Payment verified via Razorpay signature. Txn: " + request.getProviderPaymentId(), Severity.HIGH));

        if (notificationRepository != null && savedPayment.getUser() != null) {
            Notification notif = new Notification();
            notif.setUser(savedPayment.getUser());
            notif.setType("MEMBERSHIP_ACTIVATED");
            notif.setTitle("Membership Activated");
            notif.setMessage("Your membership payment was successfully verified! Welcome to premium tier.");
            notif.setLink("/membership");
            notif.setRead(false);
            notificationRepository.save(notif);
        }

        return mapToPaymentResponse(savedPayment);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // REFUND — ADMIN ONLY REAL RAZORPAY REFUND
    // ─────────────────────────────────────────────────────────────────────────

    @Override
    @Transactional
    public PaymentResponse refundPayment(Long paymentId, String reason, Long adminUserId) {
        User admin = userRepository.findById(adminUserId).orElse(null);
        if (admin == null || admin.getRoles().stream().noneMatch(r -> "ROLE_ADMIN".equalsIgnoreCase(r.getName()))) {
            throw new AccessDeniedException("Only administrators can process refunds.");
        }

        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found: " + paymentId));

        if (payment.getStatus() == PaymentStatus.REFUNDED) {
            return mapToPaymentResponse(payment);
        }

        if (payment.getStatus() != PaymentStatus.SUCCESS) {
            throw new BadRequestException("Only successful payments can be refunded. Current status: " + payment.getStatus());
        }

        String providerPaymentId = payment.getProviderPaymentId() != null && !payment.getProviderPaymentId().isBlank()
                ? payment.getProviderPaymentId()
                : payment.getTransactionId();

        if (providerPaymentId == null || providerPaymentId.isBlank()) {
            throw new BadRequestException("Cannot refund: Provider payment ID is not available.");
        }

        if (razorpayClientService == null || !razorpayClientService.isConfigured()) {
            throw new com.amoria.exception.PaymentGatewayException("Payment gateway is temporarily unavailable. Razorpay credentials not configured.");
        }

        // Call genuine Razorpay Refund API
        com.amoria.service.payment.RazorpayRefundResponse refund = razorpayClientService.createRefund(
                providerPaymentId,
                payment.getAmount(),
                reason,
                java.util.Map.of("paymentId", String.valueOf(payment.getId()))
        );

        payment.setStatus(PaymentStatus.REFUNDED);
        payment.setRefundAmount(payment.getAmount());
        payment.setRefundStatus(refund != null ? refund.getStatus() : "SUCCESS");
        payment.setProviderRefundId(refund != null ? refund.getId() : null);
        payment.setRefundReason(reason != null ? reason : "Admin refund");
        payment.setRefundedAt(LocalDateTime.now());
        Payment saved = paymentRepository.save(payment);

        // Cancel subscription
        Subscription sub = payment.getSubscription();
        if (sub != null && "ACTIVE".equalsIgnoreCase(sub.getStatus())) {
            sub.setStatus("CANCELLED");
            subscriptionRepository.save(sub);
        }

        auditLogRepository.save(new AuditLog(admin, "PAYMENT_REFUNDED", "Payment",
                saved.getId(), "Payment refunded via Razorpay. Refund ID: " + (refund != null ? refund.getId() : "N/A"), Severity.HIGH));

        if (notificationRepository != null && saved.getUser() != null) {
            Notification notif = new Notification();
            notif.setUser(saved.getUser());
            notif.setType("MEMBERSHIP_REFUNDED");
            notif.setTitle("Payment Refunded");
            notif.setMessage("Your membership payment of " + saved.getCurrency() + " " + saved.getAmount() + " has been refunded.");
            notif.setLink("/membership");
            notif.setRead(false);
            notificationRepository.save(notif);
        }

        return mapToPaymentResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public Payment getPaymentById(Long paymentId) {
        return paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found: " + paymentId));
    }

    // ─────────────────────────────────────────────────────────────────────────
    // MAPPING
    // ─────────────────────────────────────────────────────────────────────────

    private PaymentResponse mapToPaymentResponse(Payment payment) {
        String planName = payment.getSubscription() != null && payment.getSubscription().getPlan() != null
                ? payment.getSubscription().getPlan().getName()
                : "N/A";
        Long subId = payment.getSubscription() != null ? payment.getSubscription().getId() : null;

        PaymentResponse response = new PaymentResponse(
                payment.getId(),
                payment.getUser().getId(),
                payment.getUser().getFullName(),
                payment.getUser().getEmail(),
                subId,
                planName,
                payment.getAmount(),
                payment.getCurrency(),
                payment.getStatus().name(),
                payment.getProvider(),
                payment.getTransactionId(),
                payment.getCreatedAt(),
                payment.getCompletedAt()
        );
        response.setCustomerReference(payment.getCustomerReference());
        response.setProviderOrderId(payment.getProviderOrderId());
        response.setProviderPaymentId(payment.getProviderPaymentId());
        response.setRefundAmount(payment.getRefundAmount());
        response.setRefundStatus(payment.getRefundStatus());
        response.setProviderRefundId(payment.getProviderRefundId());
        response.setRefundReason(payment.getRefundReason());
        response.setRefundedAt(payment.getRefundedAt());
        if (razorpayClientService != null && razorpayClientService.isConfigured()) {
            response.setKeyId(razorpayClientService.getKeyId());
        }
        return response;
    }

}
