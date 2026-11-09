package com.letsmeet.controller;

import com.letsmeet.dto.request.PhonePeInitiateRequest;
import com.letsmeet.dto.response.ApiResponse;
import com.letsmeet.dto.response.PhonePeInitiateResponse;
import com.letsmeet.entity.AuditLog;
import com.letsmeet.entity.Notification;
import com.letsmeet.entity.Payment;
import com.letsmeet.entity.Subscription;
import com.letsmeet.entity.SubscriptionPlan;
import com.letsmeet.entity.User;
import com.letsmeet.entity.UserProfile;
import com.letsmeet.entity.enums.Gender;
import com.letsmeet.entity.enums.PaymentStatus;
import com.letsmeet.entity.enums.Severity;
import com.letsmeet.exception.BadRequestException;
import com.letsmeet.exception.ResourceNotFoundException;
import com.letsmeet.repository.AuditLogRepository;
import com.letsmeet.repository.NotificationRepository;
import com.letsmeet.repository.PaymentRepository;
import com.letsmeet.repository.SubscriptionPlanRepository;
import com.letsmeet.repository.SubscriptionRepository;
import com.letsmeet.repository.UserProfileRepository;
import com.letsmeet.repository.UserRepository;
import com.letsmeet.security.CustomUserDetails;
import com.letsmeet.service.payment.PhonePePaymentGatewayService;
import com.phonepe.sdk.pg.common.models.response.CallbackResponse;
import com.phonepe.sdk.pg.common.models.response.OrderStatusResponse;
import com.phonepe.sdk.pg.payments.v2.models.response.StandardCheckoutPayResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/payments/phonepe")
@Tag(name = "PhonePe Payments", description = "PhonePe Standard Checkout V2 Integration APIs")
public class PhonePePaymentController {

    private static final Logger log = LoggerFactory.getLogger(PhonePePaymentController.class);

    private final PhonePePaymentGatewayService phonePeGatewayService;
    private final PaymentRepository paymentRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final SubscriptionPlanRepository planRepository;
    private final UserRepository userRepository;
    private final AuditLogRepository auditLogRepository;

    @Autowired(required = false)
    private UserProfileRepository profileRepository;

    @Autowired(required = false)
    private NotificationRepository notificationRepository;

    @Value("${app.frontend.url:https://letsmeet.tech}")
    private String frontendUrl;

    public PhonePePaymentController(PhonePePaymentGatewayService phonePeGatewayService,
                                    PaymentRepository paymentRepository,
                                    SubscriptionRepository subscriptionRepository,
                                    SubscriptionPlanRepository planRepository,
                                    UserRepository userRepository,
                                    AuditLogRepository auditLogRepository) {
        this.phonePeGatewayService = phonePeGatewayService;
        this.paymentRepository = paymentRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.planRepository = planRepository;
        this.userRepository = userRepository;
        this.auditLogRepository = auditLogRepository;
    }

    /**
     * POST /api/payments/phonepe/initiate
     * Initiates PhonePe Standard Checkout V2 payment for an authenticated member.
     */
    @PostMapping("/initiate")
    @Transactional
    @Operation(summary = "Initiate PhonePe Standard Checkout V2 payment order")
    public ResponseEntity<ApiResponse<PhonePeInitiateResponse>> initiatePayment(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody(required = false) PhonePeInitiateRequest request
    ) {
        if (userDetails == null) {
            throw new BadRequestException("Authentication required to initiate payment.");
        }

        User user = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userDetails.getId()));

        // Resolve plan (defaults to PREMIUM)
        SubscriptionPlan plan = null;
        if (request != null && request.getPlanId() != null) {
            plan = planRepository.findById(request.getPlanId()).orElse(null);
        }
        if (plan == null && request != null && request.getPlanCode() != null) {
            plan = planRepository.findByCode(request.getPlanCode().toUpperCase()).orElse(null);
        }
        if (plan == null) {
            plan = planRepository.findByCode("PREMIUM")
                    .orElseThrow(() -> new ResourceNotFoundException("Premium membership plan not found"));
        }

        // Gender-based pricing
        UserProfile profile = profileRepository != null
                ? profileRepository.findByUserId(user.getId()).orElse(null)
                : null;
        Gender gender = profile != null ? profile.getGender() : null;

        boolean isAnnual = request != null && "ANNUAL".equalsIgnoreCase(request.getBillingCycle());
        BigDecimal price = plan.getEffectivePriceForGender(gender, isAnnual);
        if (price == null || price.compareTo(BigDecimal.ZERO) <= 0) {
            price = (gender == Gender.FEMALE) ? BigDecimal.valueOf(99.00) : BigDecimal.valueOf(499.00);
        }

        // Amount in paise (PhonePe expects paise: ₹499 = 49900)
        long amountInPaise = price.multiply(BigDecimal.valueOf(100)).longValue();

        // Unique Merchant Order ID (Alphanumeric, max 36 chars)
        String merchantOrderId = "LTM" + System.currentTimeMillis() + UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();

        // Create pending subscription record
        LocalDateTime start = LocalDateTime.now();
        int days = isAnnual ? 365 : ((plan.getDurationDays() != null && plan.getDurationDays() > 0) ? plan.getDurationDays() : 30);
        LocalDateTime end = start.plusDays(days);

        Subscription subscription = new Subscription(user, plan, start, end);
        subscription.setStatus("PENDING");
        Subscription savedSub = subscriptionRepository.save(subscription);

        // Create pending payment record
        Payment payment = new Payment(user, savedSub, price, "INR", PaymentStatus.PENDING);
        payment.setProvider("PHONEPE");
        payment.setProviderOrderId(merchantOrderId);
        payment.setCustomerReference("PhonePe Standard Checkout V2");
        Payment savedPayment = paymentRepository.save(payment);

        log.info("Initialized local Payment ID={} for user={}, merchantOrderId={}, amount=₹{}",
                savedPayment.getId(), user.getId(), merchantOrderId, price);

        // Return URL where user will be redirected by PhonePe
        String redirectBase = (frontendUrl != null && !frontendUrl.isBlank()) ? frontendUrl.replaceAll("/+$", "") : "https://letsmeet.tech";
        String redirectUrl = redirectBase + "/membership?payment=phonepe&orderId=" + merchantOrderId;

        // Call PhonePe Standard Checkout V2 SDK
        StandardCheckoutPayResponse payResponse = phonePeGatewayService.initiatePayment(
                merchantOrderId,
                amountInPaise,
                redirectUrl,
                "Let's Meet " + plan.getName()
        );

        // Update payment with PhonePe internal order ID
        savedPayment.setProviderPaymentId(payResponse.getOrderId());
        paymentRepository.save(savedPayment);

        PhonePeInitiateResponse response = new PhonePeInitiateResponse(
                merchantOrderId,
                payResponse.getOrderId(),
                payResponse.getRedirectUrl(),
                price,
                "INR",
                payResponse.getState()
        );

        return ResponseEntity.ok(ApiResponse.success("PhonePe payment order initiated successfully", response));
    }

    /**
     * GET /api/payments/phonepe/status/{orderId}
     * Queries PhonePe Order Status API and activates membership if completed.
     */
    @GetMapping("/status/{orderId}")
    @Transactional
    @Operation(summary = "Query PhonePe payment order status and verify fulfillment")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getPaymentStatus(
            @PathVariable String orderId,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        log.info("Checking PhonePe payment status for orderId={}", orderId);

        // Find payment by merchantOrderId or providerPaymentId
        Payment payment = paymentRepository.findByProviderOrderId(orderId)
                .or(() -> paymentRepository.findByProviderPaymentId(orderId))
                .orElseThrow(() -> new ResourceNotFoundException("Payment record not found for orderId: " + orderId));

        // If user is authenticated, ensure customer ownership unless admin
        if (userDetails != null) {
            boolean isAdmin = userDetails.getAuthorities().stream()
                    .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ROLE_SUPER_ADMIN"));
            if (!isAdmin && !payment.getUser().getId().equals(userDetails.getId())) {
                throw new BadRequestException("Unauthorized access to payment status.");
            }
        }

        // If already verified/completed locally, return fast
        if (payment.getStatus() == PaymentStatus.SUCCESS || payment.getStatus() == PaymentStatus.VERIFIED) {
            Map<String, Object> data = buildStatusResponse(payment, "COMPLETED", true);
            return ResponseEntity.ok(ApiResponse.success("Payment already verified and active", data));
        }

        // Query PhonePe Order Status API directly (Requirement #9)
        OrderStatusResponse orderStatus = phonePeGatewayService.getOrderStatus(payment.getProviderOrderId());
        String state = (orderStatus != null && orderStatus.getState() != null) ? orderStatus.getState() : "PENDING";
        log.info("PhonePe live state for {}: {}", payment.getProviderOrderId(), state);

        boolean isActivated = false;
        if ("COMPLETED".equalsIgnoreCase(state)) {
            activateMembershipForPayment(payment, orderStatus.getOrderId());
            isActivated = true;
        } else if ("FAILED".equalsIgnoreCase(state)) {
            payment.setStatus(PaymentStatus.FAILED);
            payment.setUpdatedAt(LocalDateTime.now());
            if (payment.getSubscription() != null) {
                payment.getSubscription().setStatus("FAILED");
                subscriptionRepository.save(payment.getSubscription());
            }
            paymentRepository.save(payment);
        }

        Map<String, Object> data = buildStatusResponse(payment, state, isActivated);
        return ResponseEntity.ok(ApiResponse.success("PhonePe order status retrieved", data));
    }

    /**
     * POST /api/payments/phonepe/callback
     * Server-to-Server (S2S) Webhook called by PhonePe on payment completion.
     */
    @PostMapping("/callback")
    @Transactional
    @Operation(summary = "PhonePe Server-to-Server Webhook callback endpoint")
    public ResponseEntity<Map<String, Object>> handleCallback(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestBody String rawPayload
    ) {
        log.info("Received PhonePe Webhook Callback. Body length: {} bytes", (rawPayload != null ? rawPayload.length() : 0));

        String merchantOrderId = null;
        try {
            // Validate callback with official SDK
            CallbackResponse callback = phonePeGatewayService.validateCallback(authHeader, rawPayload);
            if (callback != null && callback.getPayload() != null) {
                merchantOrderId = callback.getPayload().getOriginalMerchantOrderId();
                if (merchantOrderId == null || merchantOrderId.isBlank()) {
                    merchantOrderId = callback.getPayload().getMerchantOrderId();
                }
            }
        } catch (Exception e) {
            log.warn("PhonePe SDK callback validation notice: {}. Fallback parsing payload.", e.getMessage());
        }

        // Fallback extraction of merchantOrderId if SDK didn't extract
        if (merchantOrderId == null && rawPayload != null && rawPayload.contains("merchantOrderId")) {
            merchantOrderId = extractJsonField(rawPayload, "merchantOrderId");
        }
        if (merchantOrderId == null && rawPayload != null && rawPayload.contains("originalMerchantOrderId")) {
            merchantOrderId = extractJsonField(rawPayload, "originalMerchantOrderId");
        }

        if (merchantOrderId == null || merchantOrderId.isBlank()) {
            log.error("Could not extract merchantOrderId from PhonePe webhook payload: {}", rawPayload);
            Map<String, Object> err = new HashMap<>();
            err.put("status", "FAILED");
            err.put("message", "Missing merchantOrderId in callback");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(err);
        }

        // Find payment record
        final String finalMerchantOrderId = merchantOrderId;
        Optional<Payment> paymentOpt = paymentRepository.findByProviderOrderId(finalMerchantOrderId)
                .or(() -> paymentRepository.findByProviderPaymentId(finalMerchantOrderId));

        if (paymentOpt.isEmpty()) {
            log.error("Payment not found for webhook merchantOrderId: {}", finalMerchantOrderId);
            Map<String, Object> notFound = new HashMap<>();
            notFound.put("status", "NOT_FOUND");
            return ResponseEntity.status(HttpStatus.OK).body(notFound);
        }

        Payment payment = paymentOpt.get();

        // Idempotency: If already verified, do not process again (Requirement #12)
        if (payment.getStatus() == PaymentStatus.SUCCESS || payment.getStatus() == PaymentStatus.VERIFIED) {
            log.info("Webhook: Payment {} already verified. Skipping duplicate processing.", payment.getId());
            Map<String, Object> res = new HashMap<>();
            res.put("status", "SUCCESS");
            res.put("message", "Already processed");
            return ResponseEntity.ok(res);
        }

        // CRITICAL (Requirement #9): Verify live status with PhonePe Order Status API
        OrderStatusResponse liveStatus = phonePeGatewayService.getOrderStatus(payment.getProviderOrderId());
        String liveState = (liveStatus != null && liveStatus.getState() != null) ? liveStatus.getState() : "PENDING";
        log.info("Webhook verified live state for {}: {}", payment.getProviderOrderId(), liveState);

        Map<String, Object> res = new HashMap<>();
        if ("COMPLETED".equalsIgnoreCase(liveState)) {
            activateMembershipForPayment(payment, liveStatus.getOrderId());
            res.put("status", "SUCCESS");
            res.put("message", "Payment verified and membership activated");
        } else if ("FAILED".equalsIgnoreCase(liveState)) {
            payment.setStatus(PaymentStatus.FAILED);
            payment.setUpdatedAt(LocalDateTime.now());
            if (payment.getSubscription() != null) {
                payment.getSubscription().setStatus("FAILED");
                subscriptionRepository.save(payment.getSubscription());
            }
            paymentRepository.save(payment);
            res.put("status", "RECORDED");
            res.put("message", "Payment recorded as failed");
        } else {
            res.put("status", "PENDING");
            res.put("message", "Payment is still pending");
        }

        return ResponseEntity.ok(res);
    }

    /**
     * Idempotently activates the user's membership and transitions payment to SUCCESS.
     * Uses both synchronized JVM locking and atomic DB-level conditional transition
     * to eliminate race conditions across concurrent webhook/status requests.
     */
    private synchronized void activateMembershipForPayment(Payment payment, String phonePeTxnId) {
        if (payment.getStatus() == PaymentStatus.SUCCESS || payment.getStatus() == PaymentStatus.VERIFIED) {
            return;
        }

        String effectiveTxnId = (phonePeTxnId != null && !phonePeTxnId.isBlank())
                ? phonePeTxnId
                : (payment.getTransactionId() != null ? payment.getTransactionId() : payment.getProviderOrderId());

        // Atomic DB-level transition: only 1 concurrent process can transition from PENDING/UNDER_REVIEW -> SUCCESS
        int rowsUpdated = paymentRepository.transitionPaymentStatus(
                payment.getId(),
                PaymentStatus.PENDING,
                PaymentStatus.UNDER_REVIEW,
                PaymentStatus.SUCCESS,
                effectiveTxnId,
                LocalDateTime.now()
        );

        if (rowsUpdated == 0) {
            log.info("Payment ID={} already transitioned by a concurrent thread. Skipping duplicate activation.", payment.getId());
            return;
        }

        // 1. Update Payment Entity state in memory
        payment.setStatus(PaymentStatus.SUCCESS);
        payment.setTransactionId(effectiveTxnId);
        payment.setCompletedAt(LocalDateTime.now());
        payment.setUpdatedAt(LocalDateTime.now());

        // 2. Activate Linked Subscription
        Subscription sub = payment.getSubscription();
        if (sub != null) {
            // Cancel any prior active subscriptions for this user to prevent duplicate active tiers
            subscriptionRepository.findActiveSubscription(payment.getUser().getId(), LocalDateTime.now())
                    .ifPresent(active -> {
                        if (!active.getId().equals(sub.getId())) {
                            active.setStatus("CANCELLED");
                            subscriptionRepository.save(active);
                        }
                    });

            sub.setStatus("ACTIVE");
            sub.setCurrentPeriodStart(LocalDateTime.now());
            int durationDays = (sub.getPlan() != null && sub.getPlan().getDurationDays() != null)
                    ? sub.getPlan().getDurationDays()
                    : 30;
            sub.setCurrentPeriodEnd(LocalDateTime.now().plusDays(durationDays));
            subscriptionRepository.save(sub);
        }

        // 3. Create In-App Notification
        if (notificationRepository != null && payment.getUser() != null) {
            Notification notif = new Notification();
            notif.setUser(payment.getUser());
            notif.setType("MEMBERSHIP_ACTIVATED");
            notif.setTitle("Let's Meet Premium Activated");
            notif.setMessage("Your payment via PhonePe was successfully verified! Unlimited chat, video calls, and priority matching are now active.");
            notif.setLink("/membership");
            notif.setRead(false);
            notificationRepository.save(notif);
        }

        // 4. Audit Trail
        auditLogRepository.save(new AuditLog(
                payment.getUser(),
                "PHONEPE_PAYMENT_SUCCESS",
                "Payment",
                payment.getId(),
                "PhonePe checkout verified for order " + payment.getProviderOrderId() + ". Premium membership activated.",
                Severity.HIGH
        ));

        log.info("Successfully activated Premium Membership for user {} (paymentId={}, orderId={})",
                payment.getUser().getId(), payment.getId(), payment.getProviderOrderId());
    }

    private Map<String, Object> buildStatusResponse(Payment payment, String state, boolean isActivated) {
        Map<String, Object> data = new HashMap<>();
        data.put("merchantOrderId", payment.getProviderOrderId());
        data.put("orderId", payment.getProviderPaymentId());
        data.put("status", payment.getStatus().name());
        data.put("state", state);
        data.put("amount", payment.getAmount());
        data.put("currency", payment.getCurrency());
        data.put("isMembershipActive", isActivated || payment.getStatus() == PaymentStatus.SUCCESS || payment.getStatus() == PaymentStatus.VERIFIED);
        return data;
    }

    private String extractJsonField(String json, String fieldName) {
        try {
            String target = "\"" + fieldName + "\"";
            int idx = json.indexOf(target);
            if (idx == -1) return null;
            int colon = json.indexOf(":", idx + target.length());
            if (colon == -1) return null;
            int startQuote = json.indexOf("\"", colon);
            if (startQuote == -1) return null;
            int endQuote = json.indexOf("\"", startQuote + 1);
            if (endQuote == -1) return null;
            return json.substring(startQuote + 1, endQuote);
        } catch (Exception e) {
            return null;
        }
    }
}

