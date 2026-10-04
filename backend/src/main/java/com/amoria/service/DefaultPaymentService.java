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
import com.amoria.repository.PaymentRepository;
import com.amoria.repository.SubscriptionRepository;
import com.amoria.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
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

    public DefaultPaymentService(PaymentRepository paymentRepository,
                                 SubscriptionRepository subscriptionRepository,
                                 UserRepository userRepository,
                                 AuditLogRepository auditLogRepository) {
        this.paymentRepository = paymentRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.userRepository = userRepository;
        this.auditLogRepository = auditLogRepository;
    }

    @Override
    @Transactional
    public Payment createPendingPayment(User user, Subscription subscription, BigDecimal amount,
                                        String currency, String provider, String reference) {
        Payment payment = new Payment(user, subscription, amount, currency, PaymentStatus.PENDING);
        payment.setProvider(provider != null && !provider.isBlank() ? provider : "MANUAL_CONCIERGE_VERIFICATION");
        payment.setTransactionId(reference != null && !reference.isBlank() ? reference : "PENDING_REF_" + subscription.getId());
        return paymentRepository.save(payment);
    }

    @Override
    @Transactional
    public PaymentResponse verifyAndActivatePayment(Long paymentId, String externalTransactionId, Long verifiedByUserId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment transaction not found: " + paymentId));

        if (payment.getStatus() != PaymentStatus.PENDING) {
            throw new BadRequestException("Only pending payments can be verified. Current status: " + payment.getStatus());
        }

        payment.setStatus(PaymentStatus.SUCCESS);
        payment.setTransactionId(externalTransactionId != null && !externalTransactionId.isBlank()
                ? externalTransactionId
                : "VERIF_REF_" + payment.getId() + "_" + System.currentTimeMillis());
        payment.setCompletedAt(LocalDateTime.now());
        Payment savedPayment = paymentRepository.save(payment);

        Subscription sub = payment.getSubscription();
        if (sub != null) {
            // Cancel any previously active subscription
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

        if (verifiedByUserId != null) {
            User admin = userRepository.findById(verifiedByUserId).orElse(null);
            auditLogRepository.save(new AuditLog(admin, "PAYMENT_VERIFIED", "Payment",
                    savedPayment.getId(), "Payment verified and subscription activated. Txn: " + savedPayment.getTransactionId(), Severity.HIGH));
        }

        return mapToPaymentResponse(savedPayment);
    }

    @Override
    @Transactional
    public PaymentResponse rejectPayment(Long paymentId, String reason, Long verifiedByUserId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment transaction not found: " + paymentId));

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

        if (verifiedByUserId != null) {
            User admin = userRepository.findById(verifiedByUserId).orElse(null);
            auditLogRepository.save(new AuditLog(admin, "PAYMENT_REJECTED", "Payment",
                    savedPayment.getId(), "Payment rejected: " + reason, Severity.MEDIUM));
        }

        return mapToPaymentResponse(savedPayment);
    }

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

    private PaymentResponse mapToPaymentResponse(Payment payment) {
        String planName = payment.getSubscription() != null && payment.getSubscription().getPlan() != null
                ? payment.getSubscription().getPlan().getName()
                : "N/A";
        Long subId = payment.getSubscription() != null ? payment.getSubscription().getId() : null;

        return new PaymentResponse(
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
    }
}
