package com.amoria.service;

import com.amoria.dto.response.PaymentResponse;
import com.amoria.entity.AuditLog;
import com.amoria.entity.Payment;
import com.amoria.entity.Role;
import com.amoria.entity.Subscription;
import com.amoria.entity.SubscriptionPlan;
import com.amoria.entity.User;
import com.amoria.entity.enums.PaymentStatus;
import com.amoria.exception.BadRequestException;
import com.amoria.exception.ResourceNotFoundException;
import com.amoria.repository.AuditLogRepository;
import com.amoria.repository.PaymentRepository;
import com.amoria.repository.SubscriptionRepository;
import com.amoria.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PaymentSecurityTest {

    @Mock
    private PaymentRepository paymentRepository;

    @Mock
    private SubscriptionRepository subscriptionRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private AuditLogRepository auditLogRepository;

    @InjectMocks
    private DefaultPaymentService paymentService;

    private User customer;
    private User attacker;
    private User admin;
    private SubscriptionPlan premiumPlan;
    private Subscription subscription;
    private Payment pendingPayment;

    @BeforeEach
    void setUp() {
        customer = new User();
        customer.setId(100L);
        customer.setFullName("Julian Vance");
        customer.setEmail("julian@amoria.test");
        customer.getRoles().add(new Role("ROLE_MEMBER", "Verified Member"));

        attacker = new User();
        attacker.setId(666L);
        attacker.setFullName("Attacker Bob");
        attacker.setEmail("attacker@amoria.test");
        attacker.getRoles().add(new Role("ROLE_MEMBER", "Verified Member"));

        admin = new User();
        admin.setId(1L);
        admin.setFullName("Admin Claire");
        admin.setEmail("claire.admin@amoria.test");
        admin.getRoles().add(new Role("ROLE_ADMIN", "System Administrator"));

        premiumPlan = new SubscriptionPlan("PREMIUM", "Concierge Match", new BigDecimal("59.00"), new BigDecimal("590.00"), 9999);
        premiumPlan.setId(2L);

        subscription = new Subscription(customer, premiumPlan, LocalDateTime.now(), LocalDateTime.now().plusMonths(1));
        subscription.setId(500L);
        subscription.setStatus("PENDING");

        pendingPayment = new Payment(customer, subscription, new BigDecimal("59.00"), "USD", PaymentStatus.PENDING);
        pendingPayment.setId(1000L);
    }

    @Test
    @DisplayName("createPendingPayment: creates payment in PENDING status without fake transactionId")
    void createPendingPayment_SetsPendingStatus_DoesNotGenerateFakeTxnId() {
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));

        Payment payment = paymentService.createPendingPayment(
                customer, subscription, new BigDecimal("59.00"), "USD", "STRIPE", "CUST_REF_123"
        );

        assertNotNull(payment);
        assertEquals(PaymentStatus.PENDING, payment.getStatus());
        // transactionId MUST remain null until admin verification
        assertNull(payment.getTransactionId(), "transactionId must remain null upon creation");
        assertEquals("CUST_REF_123", payment.getCustomerReference());
        verify(paymentRepository).save(any(Payment.class));
    }

    @Test
    @DisplayName("submitCustomerReference: customer submits reference, status MUST remain PENDING")
    void submitCustomerReference_Succeeds_KeepsPendingStatus() {
        when(paymentRepository.findById(1000L)).thenReturn(Optional.of(pendingPayment));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));

        PaymentResponse response = paymentService.submitCustomerReference(1000L, "BANK-TXN-998877", 100L);

        assertNotNull(response);
        assertEquals("PENDING", response.getStatus(), "Payment status MUST remain PENDING after reference submission");
        assertEquals("BANK-TXN-998877", response.getCustomerReference());
        assertNull(response.getTransactionId(), "transactionId must NOT be set by customer reference submission");
        verify(paymentRepository).save(pendingPayment);
    }

    @Test
    @DisplayName("submitCustomerReference: IDOR protection throws AccessDeniedException when another user attempts to update reference")
    void submitCustomerReference_ThrowsAccessDenied_WhenUserDoesNotOwnPayment() {
        when(paymentRepository.findById(1000L)).thenReturn(Optional.of(pendingPayment));

        assertThrows(AccessDeniedException.class, () ->
                paymentService.submitCustomerReference(1000L, "MALICIOUS-REF", 666L)
        );

        verify(paymentRepository, never()).save(any());
    }

    @Test
    @DisplayName("submitCustomerReference: throws BadRequestException if payment is not PENDING")
    void submitCustomerReference_ThrowsBadRequest_WhenPaymentNotPending() {
        pendingPayment.setStatus(PaymentStatus.SUCCESS);
        when(paymentRepository.findById(1000L)).thenReturn(Optional.of(pendingPayment));

        assertThrows(BadRequestException.class, () ->
                paymentService.submitCustomerReference(1000L, "REF-123", 100L)
        );

        verify(paymentRepository, never()).save(any());
    }

    @Test
    @DisplayName("verifyAndActivatePayment: admin verifies payment, transitions to SUCCESS and activates subscription")
    void verifyAndActivatePayment_Success_SetsSuccessAndActivatesSubscription() {
        when(paymentRepository.findById(1000L)).thenReturn(Optional.of(pendingPayment));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));
        when(userRepository.findById(1L)).thenReturn(Optional.of(admin));
        when(subscriptionRepository.findActiveSubscription(eq(100L), any())).thenReturn(Optional.empty());

        PaymentResponse response = paymentService.verifyAndActivatePayment(1000L, "EXT-PAYPAL-776655", 1L);

        assertNotNull(response);
        assertEquals("SUCCESS", response.getStatus());
        assertEquals("EXT-PAYPAL-776655", response.getTransactionId());
        assertEquals("ACTIVE", subscription.getStatus(), "Linked subscription must be set to ACTIVE");

        verify(paymentRepository).save(pendingPayment);
        verify(subscriptionRepository).save(subscription);
        verify(auditLogRepository).save(any(AuditLog.class));
    }

    @Test
    @DisplayName("verifyAndActivatePayment: cancels existing active subscription when new subscription is activated")
    void verifyAndActivatePayment_CancelsPreviousActiveSubscription_WhenNewSubscriptionActivated() {
        Subscription existingActive = new Subscription(customer, premiumPlan, LocalDateTime.now().minusDays(15), LocalDateTime.now().plusDays(15));
        existingActive.setId(499L);
        existingActive.setStatus("ACTIVE");

        when(paymentRepository.findById(1000L)).thenReturn(Optional.of(pendingPayment));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));
        when(userRepository.findById(1L)).thenReturn(Optional.of(admin));
        when(subscriptionRepository.findActiveSubscription(eq(100L), any())).thenReturn(Optional.of(existingActive));

        paymentService.verifyAndActivatePayment(1000L, "EXT-TXN-123", 1L);

        assertEquals("CANCELLED", existingActive.getStatus(), "Previous active subscription must be cancelled");
        assertEquals("ACTIVE", subscription.getStatus(), "New subscription must be active");
        verify(subscriptionRepository).save(existingActive);
        verify(subscriptionRepository).save(subscription);
    }

    @Test
    @DisplayName("verifyAndActivatePayment: throws BadRequestException if payment is already processed")
    void verifyAndActivatePayment_ThrowsBadRequest_WhenPaymentNotPending() {
        pendingPayment.setStatus(PaymentStatus.SUCCESS);
        when(paymentRepository.findById(1000L)).thenReturn(Optional.of(pendingPayment));

        assertThrows(BadRequestException.class, () ->
                paymentService.verifyAndActivatePayment(1000L, "TXN-123", 1L)
        );

        verify(paymentRepository, never()).save(any());
        verify(subscriptionRepository, never()).save(any());
    }

    @Test
    @DisplayName("rejectPayment: admin rejects payment, transitions to FAILED and cancels subscription")
    void rejectPayment_Success_SetsFailedAndCancelsSubscription() {
        when(paymentRepository.findById(1000L)).thenReturn(Optional.of(pendingPayment));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));
        when(userRepository.findById(1L)).thenReturn(Optional.of(admin));

        PaymentResponse response = paymentService.rejectPayment(1000L, "Invalid bank wire confirmation", 1L);

        assertNotNull(response);
        assertEquals("FAILED", response.getStatus());
        assertEquals("CANCELLED", subscription.getStatus(), "Subscription must be CANCELLED on payment rejection");

        verify(paymentRepository).save(pendingPayment);
        verify(subscriptionRepository).save(subscription);
        verify(auditLogRepository).save(any(AuditLog.class));
    }

    @Test
    @DisplayName("rejectPayment: throws BadRequestException if payment is already processed")
    void rejectPayment_ThrowsBadRequest_WhenPaymentNotPending() {
        pendingPayment.setStatus(PaymentStatus.FAILED);
        when(paymentRepository.findById(1000L)).thenReturn(Optional.of(pendingPayment));

        assertThrows(BadRequestException.class, () ->
                paymentService.rejectPayment(1000L, "Duplicate rejection", 1L)
        );

        verify(paymentRepository, never()).save(any());
    }
}
