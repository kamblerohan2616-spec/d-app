package com.letsmeet.service;

import com.letsmeet.dto.response.PaymentResponse;
import com.letsmeet.entity.AuditLog;
import com.letsmeet.entity.Payment;
import com.letsmeet.entity.Subscription;
import com.letsmeet.entity.User;
import com.letsmeet.entity.enums.PaymentStatus;
import com.letsmeet.entity.enums.Severity;
import com.letsmeet.exception.BadRequestException;
import com.letsmeet.exception.ResourceNotFoundException;
import com.letsmeet.repository.AuditLogRepository;
import com.letsmeet.entity.Notification;
import com.letsmeet.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import com.letsmeet.repository.PaymentRepository;
import com.letsmeet.repository.SubscriptionRepository;
import com.letsmeet.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import com.letsmeet.dto.request.CreatePaymentRequest;
import com.letsmeet.dto.response.PaymentStatusResponse;
import com.letsmeet.entity.SubscriptionPlan;
import com.letsmeet.entity.UserProfile;
import com.letsmeet.entity.enums.Gender;
import com.letsmeet.repository.SubscriptionPlanRepository;
import com.letsmeet.repository.UserProfileRepository;
import java.util.UUID;

@Service
public class DefaultPaymentService implements PaymentService {

    private final PaymentRepository paymentRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final UserRepository userRepository;
    private final AuditLogRepository auditLogRepository;
    @Autowired(required = false)
    private NotificationRepository notificationRepository;
    @Autowired(required = false)
    private com.letsmeet.service.payment.RazorpayClientService razorpayClientService;
    @Autowired(required = false)
    private SubscriptionPlanRepository planRepository;
    @Autowired(required = false)
    private UserProfileRepository profileRepository;

    @Autowired
    public DefaultPaymentService(PaymentRepository paymentRepository,
                                 SubscriptionRepository subscriptionRepository,
                                 UserRepository userRepository,
                                 AuditLogRepository auditLogRepository,
                                 @Autowired(required = false) com.letsmeet.service.payment.RazorpayClientService razorpayClientService) {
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

        if (payment.getStatus() != PaymentStatus.PENDING && payment.getStatus() != PaymentStatus.UNDER_REVIEW) {
            throw new BadRequestException("Only pending or under-review payments can be verified. Current status: " + payment.getStatus());
        }

        // Transition to SUCCESS
        payment.setStatus(PaymentStatus.SUCCESS);

        // transactionId is the real external reference provided by the admin.
        // If admin didn't supply one, fallback to customerReference (UTR) if available.
        if (externalTransactionId != null && !externalTransactionId.isBlank()) {
            payment.setTransactionId(externalTransactionId.trim());
        } else if (payment.getCustomerReference() != null && !payment.getCustomerReference().isBlank()) {
            payment.setTransactionId(payment.getCustomerReference().trim());
        }
        payment.setCompletedAt(LocalDateTime.now());
        payment.setUpdatedAt(LocalDateTime.now());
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
            int durationDays = (sub.getPlan() != null && sub.getPlan().getDurationDays() != null) ? sub.getPlan().getDurationDays() : 30;
            sub.setCurrentPeriodEnd(LocalDateTime.now().plusDays(durationDays));
            subscriptionRepository.save(sub);
        }

        // Audit log
        User admin = userRepository.findById(adminUserId).orElse(null);
        String txnInfo = externalTransactionId != null && !externalTransactionId.isBlank()
                ? "Txn: " + externalTransactionId
                : (payment.getCustomerReference() != null ? "UTR: " + payment.getCustomerReference() : "No external txn ID provided");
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
    // ADMIN REJECTION — ADMIN ONLY, transitions PENDING/UNDER_REVIEW→FAILED+CANCELLED
    // ─────────────────────────────────────────────────────────────────────────

    @Override
    @Transactional
    public PaymentResponse rejectPayment(Long paymentId, String reason, Long adminUserId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found: " + paymentId));

        if (payment.getStatus() != PaymentStatus.PENDING && payment.getStatus() != PaymentStatus.UNDER_REVIEW) {
            throw new BadRequestException("Only pending or under-review payments can be rejected. Current status: " + payment.getStatus());
        }

        payment.setStatus(PaymentStatus.FAILED);
        payment.setUpdatedAt(LocalDateTime.now());
        Payment savedPayment = paymentRepository.save(payment);

        Subscription sub = payment.getSubscription();
        if (sub != null) {
            sub.setStatus("CANCELLED");
            subscriptionRepository.save(sub);
        }

        User admin = userRepository.findById(adminUserId).orElse(null);
        if (admin == null || admin.getRoles().stream().noneMatch(r ->
                "ROLE_ADMIN".equalsIgnoreCase(r.getName()) || "ROLE_SUPER_ADMIN".equalsIgnoreCase(r.getName()))) {
            throw new AccessDeniedException("Only administrators can reject payments.");
        }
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
            if (p.getStatus() == PaymentStatus.PENDING || p.getStatus() == PaymentStatus.UNDER_REVIEW) {
                responses.add(mapToPaymentResponse(p));
            }
        }
        return responses;
    }

    @Override
    @Transactional(readOnly = true)
    public Page<PaymentResponse> getAllPayments(Pageable pageable) {
        Pageable sorted = pageable;
        if (pageable == null || pageable.getSort().isUnsorted()) {
            int pageNumber = pageable != null ? pageable.getPageNumber() : 0;
            int pageSize = pageable != null ? pageable.getPageSize() : 20;
            sorted = PageRequest.of(pageNumber, pageSize, Sort.by(Sort.Direction.DESC, "id"));
        }
        return paymentRepository.findAll(sorted).map(this::mapToPaymentResponse);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // RAZORPAY ORDER INITIATION FOR MEMBERSHIP
    // ─────────────────────────────────────────────────────────────────────────

    @Override
    @Transactional
    public Payment initiateMembershipOrder(User user, Subscription subscription, BigDecimal amount, String currency) {
        if (razorpayClientService == null || !razorpayClientService.isConfigured()) {
            throw new com.letsmeet.exception.PaymentGatewayException("Payment gateway is temporarily unavailable. Razorpay credentials are not configured.");
        }

        String curr = (currency != null && !currency.isBlank()) ? currency : "INR";
        String receipt = "AMR-SUB-" + System.currentTimeMillis() + "-" + java.util.UUID.randomUUID().toString().substring(0, 6).toUpperCase();

        java.util.Map<String, String> notes = new java.util.LinkedHashMap<>();
        notes.put("subscriptionId", String.valueOf(subscription.getId()));
        notes.put("userId", String.valueOf(user.getId()));
        if (subscription.getPlan() != null) {
            notes.put("planCode", subscription.getPlan().getCode());
        }

        com.letsmeet.service.payment.RazorpayOrderResponse order = razorpayClientService.createOrder(amount, curr, receipt, notes);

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
    public PaymentResponse verifyMembershipPayment(Long userId, Long paymentId, com.letsmeet.dto.request.VerifyPaymentRequest request) {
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
            throw new com.letsmeet.exception.PaymentGatewayException("Payment gateway is temporarily unavailable.");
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
            com.letsmeet.service.payment.RazorpayPaymentDetails paymentDetails = razorpayClientService.fetchPayment(request.getProviderPaymentId());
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
            throw new com.letsmeet.exception.PaymentGatewayException("Failed to confirm payment status with provider: " + e.getMessage());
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
        if (admin == null || admin.getRoles().stream().noneMatch(r ->
                "ROLE_ADMIN".equalsIgnoreCase(r.getName()) || "ROLE_SUPER_ADMIN".equalsIgnoreCase(r.getName()))) {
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
            throw new com.letsmeet.exception.PaymentGatewayException("Payment gateway is temporarily unavailable. Razorpay credentials not configured.");
        }

        // Call genuine Razorpay Refund API
        com.letsmeet.service.payment.RazorpayRefundResponse refund = razorpayClientService.createRefund(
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

    // ─────────────────────────────────────────────────────────────────────────
    // UPI QR PAYMENT FLOW
    // ─────────────────────────────────────────────────────────────────────────

    @Override
    @Transactional
    public PaymentStatusResponse createPaymentRequest(Long userId, CreatePaymentRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found: " + userId));

        SubscriptionPlan plan = null;
        if (request != null && request.getPlanId() != null) {
            plan = planRepository != null ? planRepository.findById(request.getPlanId()).orElse(null) : null;
        }
        if (plan == null && planRepository != null) {
            plan = planRepository.findByCode("PREMIUM")
                    .orElseGet(() -> planRepository.findAll().stream()
                            .filter(p -> p.getMonthlyPrice() != null && p.getMonthlyPrice().compareTo(BigDecimal.ZERO) > 0)
                            .findFirst()
                            .orElse(null));
        }

        UserProfile profile = profileRepository != null ? profileRepository.findByUserId(userId).orElse(null) : null;
        Gender gender = profile != null ? profile.getGender() : null;

        BigDecimal effectivePrice = (plan != null)
                ? plan.getEffectivePriceForGender(gender, false)
                : new BigDecimal("499.00");

        if (request != null && request.getAmount() != null && request.getAmount().compareTo(BigDecimal.ZERO) > 0) {
            effectivePrice = request.getAmount();
        }

        // Create or find an inactive/pending subscription for this user
        Subscription subscription = subscriptionRepository.findActiveSubscription(userId, LocalDateTime.now())
                .orElse(null);

        if (subscription == null || !"ACTIVE".equalsIgnoreCase(subscription.getStatus())) {
            subscription = new Subscription(user, plan, LocalDateTime.now(), LocalDateTime.now().plusDays(plan != null && plan.getDurationDays() != null ? plan.getDurationDays() : 30));
            subscription.setStatus("PENDING_VERIFICATION");
            subscription = subscriptionRepository.save(subscription);
        }

        // Generate unique reference ID
        String refId = "PAY-REQ-" + System.currentTimeMillis() + "-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();

        PaymentStatus status = (request != null && request.getCustomerReference() != null && !request.getCustomerReference().isBlank())
                ? PaymentStatus.UNDER_REVIEW
                : PaymentStatus.PENDING;

        Payment payment = new Payment(user, subscription, effectivePrice, "INR", status);
        payment.setProvider("UPI_QR");
        payment.setProviderOrderId(refId);
        if (request != null && request.getCustomerReference() != null) {
            payment.setCustomerReference(request.getCustomerReference().trim());
        }
        Payment saved = paymentRepository.save(payment);

        return mapToPaymentStatusResponse(saved, plan, request != null ? request.getUpiId() : null, request != null ? request.getRecipientName() : null);
    }

    @Override
    @Transactional(readOnly = true)
    public PaymentStatusResponse getPaymentStatus(String referenceId, Long userId) {
        Payment payment = findPaymentByReferenceOrId(referenceId);

        // Security check: Customer can only inspect their own payment status (unless admin)
        if (userId != null && payment.getUser() != null && !payment.getUser().getId().equals(userId)) {
            User queryingUser = userRepository.findById(userId).orElse(null);
            boolean isAdmin = queryingUser != null && queryingUser.getRoles() != null &&
                    queryingUser.getRoles().stream().anyMatch(r -> "ROLE_ADMIN".equals(r.getName()) || "ROLE_SUPER_ADMIN".equals(r.getName()));
            if (!isAdmin) {
                throw new AccessDeniedException("You are not authorized to view this payment status.");
            }
        }

        SubscriptionPlan plan = payment.getSubscription() != null ? payment.getSubscription().getPlan() : null;
        return mapToPaymentStatusResponse(payment, plan, "kamblerohan2616-3@okaxis", "Rohan Kamble");
    }

    @Override
    @Transactional
    public PaymentStatusResponse confirmPaymentSubmitted(String referenceId, String customerReference, Long userId) {
        Payment payment = findPaymentByReferenceOrId(referenceId);

        if (!payment.getUser().getId().equals(userId)) {
            throw new AccessDeniedException("You are not authorized to update this payment.");
        }

        if (payment.getStatus() == PaymentStatus.SUCCESS || payment.getStatus() == PaymentStatus.VERIFIED) {
            SubscriptionPlan plan = payment.getSubscription() != null ? payment.getSubscription().getPlan() : null;
            return mapToPaymentStatusResponse(payment, plan, "kamblerohan2616-3@okaxis", "Rohan Kamble");
        }

        if (customerReference != null && !customerReference.isBlank()) {
            payment.setCustomerReference(customerReference.trim());
        }
        payment.setStatus(PaymentStatus.UNDER_REVIEW);
        payment.setUpdatedAt(LocalDateTime.now());
        Payment saved = paymentRepository.save(payment);

        SubscriptionPlan plan = payment.getSubscription() != null ? payment.getSubscription().getPlan() : null;
        return mapToPaymentStatusResponse(saved, plan, "kamblerohan2616-3@okaxis", "Rohan Kamble");
    }

    @Override
    @Transactional
    public PaymentStatusResponse verifyPaymentByReference(String referenceId, String transactionId, Long adminUserId) {
        Payment payment = findPaymentByReferenceOrId(referenceId);

        // Transition to VERIFIED and SUCCESS
        payment.setStatus(PaymentStatus.VERIFIED);
        if (transactionId != null && !transactionId.isBlank()) {
            payment.setTransactionId(transactionId.trim());
        } else if (payment.getCustomerReference() != null && !payment.getCustomerReference().isBlank()) {
            payment.setTransactionId(payment.getCustomerReference().trim());
        } else {
            payment.setTransactionId("UPI-VERIFIED-" + System.currentTimeMillis());
        }
        payment.setCompletedAt(LocalDateTime.now());
        payment.setUpdatedAt(LocalDateTime.now());
        Payment savedPayment = paymentRepository.save(payment);

        // Activate the linked subscription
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
            int durationDays = (sub.getPlan() != null && sub.getPlan().getDurationDays() != null) ? sub.getPlan().getDurationDays() : 30;
            sub.setCurrentPeriodEnd(LocalDateTime.now().plusDays(durationDays));
            subscriptionRepository.save(sub);
        }

        // Audit log
        User admin = userRepository.findById(adminUserId).orElse(null);
        auditLogRepository.save(new AuditLog(admin, "MEMBERSHIP_PAYMENT_VERIFIED", "Payment",
                savedPayment.getId(), "Admin verified UPI payment reference " + referenceId + ". Subscription activated.", Severity.HIGH));

        // Member notification
        if (notificationRepository != null && savedPayment.getUser() != null) {
            Notification notif = new Notification();
            notif.setUser(savedPayment.getUser());
            notif.setType("MEMBERSHIP_ACTIVATED");
            notif.setTitle("Let's Meet Premium Activated");
            notif.setMessage("Your UPI payment was verified! Premium privileges, unlimited chat, voice & video calls, and curated introductions are now active.");
            notif.setLink("/membership");
            notif.setRead(false);
            notificationRepository.save(notif);
        }

        SubscriptionPlan plan = sub != null ? sub.getPlan() : null;
        return mapToPaymentStatusResponse(savedPayment, plan, "kamblerohan2616-3@okaxis", "Rohan Kamble");
    }

    private Payment findPaymentByReferenceOrId(String ref) {
        if (ref == null || ref.isBlank()) {
            throw new BadRequestException("Payment reference ID is required.");
        }
        Optional<Payment> opt = paymentRepository.findByProviderOrderId(ref.trim());
        if (opt.isPresent()) return opt.get();

        try {
            Long id = Long.parseLong(ref.trim());
            return paymentRepository.findById(id)
                    .orElseThrow(() -> new ResourceNotFoundException("Payment not found for reference: " + ref));
        } catch (NumberFormatException ignored) {
            throw new ResourceNotFoundException("Payment not found for reference: " + ref);
        }
    }

    private PaymentStatusResponse mapToPaymentStatusResponse(Payment payment, SubscriptionPlan plan, String upiId, String recipientName) {
        PaymentStatusResponse res = new PaymentStatusResponse();
        res.setReferenceId(payment.getProviderOrderId() != null ? payment.getProviderOrderId() : String.valueOf(payment.getId()));
        res.setPaymentId(payment.getId());
        res.setUserId(payment.getUser() != null ? payment.getUser().getId() : null);
        res.setPlanId(plan != null ? plan.getId() : (payment.getSubscription() != null && payment.getSubscription().getPlan() != null ? payment.getSubscription().getPlan().getId() : null));
        res.setPlanName(plan != null ? plan.getName() : (payment.getSubscription() != null && payment.getSubscription().getPlan() != null ? payment.getSubscription().getPlan().getName() : "Let's Meet Premium"));
        res.setAmount(payment.getAmount());
        res.setCurrency(payment.getCurrency() != null ? payment.getCurrency() : "INR");
        res.setStatus(payment.getStatus() != null ? payment.getStatus().name() : "PENDING");
        res.setCustomerReference(payment.getCustomerReference());
        res.setTransactionId(payment.getTransactionId());

        boolean isActive = payment.getSubscription() != null && "ACTIVE".equalsIgnoreCase(payment.getSubscription().getStatus());
        if (payment.getStatus() == PaymentStatus.SUCCESS || payment.getStatus() == PaymentStatus.VERIFIED) {
            isActive = true;
        }
        res.setMembershipActive(isActive);

        res.setUpiId(upiId != null ? upiId : "kamblerohan2616-3@okaxis");
        res.setRecipientName(recipientName != null ? recipientName : "Rohan Kamble");
        res.setCreatedAt(payment.getCreatedAt());
        res.setCompletedAt(payment.getCompletedAt());
        return res;
    }

}
