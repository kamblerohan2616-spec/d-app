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

    public DefaultPaymentService(PaymentRepository paymentRepository,
                                 SubscriptionRepository subscriptionRepository,
                                 UserRepository userRepository,
                                 AuditLogRepository auditLogRepository) {
        this.paymentRepository = paymentRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.userRepository = userRepository;
        this.auditLogRepository = auditLogRepository;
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
        return response;
    }

}
