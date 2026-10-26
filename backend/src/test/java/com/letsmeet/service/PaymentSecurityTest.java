package com.letsmeet.service;

import com.letsmeet.dto.request.VerifyPaymentRequest;
import com.letsmeet.dto.response.PaymentResponse;
import com.letsmeet.entity.AuditLog;
import com.letsmeet.entity.Payment;
import com.letsmeet.entity.Role;
import com.letsmeet.entity.Subscription;
import com.letsmeet.entity.SubscriptionPlan;
import com.letsmeet.entity.User;
import com.letsmeet.entity.enums.PaymentStatus;
import com.letsmeet.exception.BadRequestException;
import com.letsmeet.exception.PaymentGatewayException;
import com.letsmeet.exception.ResourceNotFoundException;
import com.letsmeet.repository.AuditLogRepository;
import com.letsmeet.repository.PaymentRepository;
import com.letsmeet.repository.SubscriptionRepository;
import com.letsmeet.repository.UserRepository;
import com.letsmeet.service.payment.RazorpayOrderResponse;
import com.letsmeet.service.payment.RazorpayPaymentDetails;
import com.letsmeet.service.payment.RazorpayRefundResponse;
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

    @Mock
    private com.letsmeet.service.payment.RazorpayClientService razorpayClientService;

    @InjectMocks
    private DefaultPaymentService paymentService;

    private User customer;
    private User attacker;
    private User admin;
    private User superAdmin;
    private SubscriptionPlan premiumPlan;
    private Subscription subscription;
    private Payment pendingPayment;

    @BeforeEach
    void setUp() {
        customer = new User();
        customer.setId(100L);
        customer.setFullName("Julian Vance");
        customer.setEmail("julian@letsmeet.test");
        customer.getRoles().add(new Role("ROLE_MEMBER", "Verified Member"));

        attacker = new User();
        attacker.setId(666L);
        attacker.setFullName("Attacker Bob");
        attacker.setEmail("attacker@letsmeet.test");
        attacker.getRoles().add(new Role("ROLE_MEMBER", "Verified Member"));

        admin = new User();
        admin.setId(1L);
        admin.setFullName("Admin Claire");
        admin.setEmail("claire.admin@letsmeet.test");
        admin.getRoles().add(new Role("ROLE_ADMIN", "System Administrator"));

        superAdmin = new User();
        superAdmin.setId(999L);
        superAdmin.setFullName("Super Admin Sam");
        superAdmin.setEmail("super.admin@letsmeet.test");
        superAdmin.getRoles().add(new Role("ROLE_SUPER_ADMIN", "Super Administrator"));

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
    @DisplayName("verifyAndActivatePayment: admin verifies payment with UNDER_REVIEW status (submitted UTR)")
    void verifyAndActivatePayment_UnderReview_Success_SetsSuccessAndActivatesSubscription() {
        pendingPayment.setStatus(PaymentStatus.UNDER_REVIEW);
        pendingPayment.setCustomerReference("UTR123456789012");
        when(paymentRepository.findById(1000L)).thenReturn(Optional.of(pendingPayment));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));
        when(userRepository.findById(1L)).thenReturn(Optional.of(admin));
        when(subscriptionRepository.findActiveSubscription(eq(100L), any())).thenReturn(Optional.empty());

        PaymentResponse response = paymentService.verifyAndActivatePayment(1000L, null, 1L);

        assertNotNull(response);
        assertEquals("SUCCESS", response.getStatus());
        assertEquals("UTR123456789012", response.getTransactionId(), "Should fallback to customerReference UTR when externalTransactionId is null");
        assertEquals("ACTIVE", subscription.getStatus(), "Linked subscription must be set to ACTIVE");

        verify(paymentRepository).save(pendingPayment);
        verify(subscriptionRepository).save(subscription);
        verify(auditLogRepository).save(any(AuditLog.class));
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
    @DisplayName("rejectPayment: admin rejects payment with UNDER_REVIEW status")
    void rejectPayment_UnderReview_Success_SetsFailedAndCancelsSubscription() {
        pendingPayment.setStatus(PaymentStatus.UNDER_REVIEW);
        when(paymentRepository.findById(1000L)).thenReturn(Optional.of(pendingPayment));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));
        when(userRepository.findById(1L)).thenReturn(Optional.of(admin));

        PaymentResponse response = paymentService.rejectPayment(1000L, "UTR invalid with bank statement", 1L);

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

    @Test
    @DisplayName("initiateMembershipOrder: creates Razorpay order and links to Payment entity")
    void initiateMembershipOrder_Succeeds_WhenClientConfigured() {
        when(razorpayClientService.isConfigured()).thenReturn(true);
        RazorpayOrderResponse orderResponse = new RazorpayOrderResponse();
        orderResponse.setId("order_rzp_555");
        orderResponse.setAmount(5900L);
        orderResponse.setCurrency("INR");
        orderResponse.setStatus("created");
        when(razorpayClientService.createOrder(any(), any(), any(), any())).thenReturn(orderResponse);
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));

        Payment payment = paymentService.initiateMembershipOrder(customer, subscription, new BigDecimal("59.00"), "INR");

        assertNotNull(payment);
        assertEquals("order_rzp_555", payment.getProviderOrderId());
        assertEquals(PaymentStatus.PENDING, payment.getStatus());
        verify(paymentRepository).save(any(Payment.class));
    }

    @Test
    @DisplayName("initiateMembershipOrder: throws PaymentGatewayException when client unconfigured")
    void initiateMembershipOrder_FailsClosed_WhenClientUnconfigured() {
        when(razorpayClientService.isConfigured()).thenReturn(false);

        assertThrows(PaymentGatewayException.class, () ->
                paymentService.initiateMembershipOrder(customer, subscription, new BigDecimal("59.00"), "INR")
        );
    }

    @Test
    @DisplayName("verifyMembershipPayment: succeeds and activates subscription when signature is valid")
    void verifyMembershipPayment_Succeeds_WhenSignatureValid() {
        pendingPayment.setProviderOrderId("order_rzp_555");
        when(paymentRepository.findById(1000L)).thenReturn(Optional.of(pendingPayment));
        when(razorpayClientService.isConfigured()).thenReturn(true);
        when(razorpayClientService.verifyPaymentSignature("order_rzp_555", "pay_rzp_777", "valid_sig")).thenReturn(true);

        RazorpayPaymentDetails details = new RazorpayPaymentDetails();
        details.setId("pay_rzp_777");
        details.setOrderId("order_rzp_555");
        details.setStatus("captured");
        details.setCaptured(true);
        details.setAmount(5900L);
        when(razorpayClientService.fetchPayment("pay_rzp_777")).thenReturn(details);

        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));
        when(subscriptionRepository.findActiveSubscription(eq(100L), any())).thenReturn(Optional.empty());

        VerifyPaymentRequest request = new VerifyPaymentRequest("order_rzp_555", "pay_rzp_777", "valid_sig");
        PaymentResponse response = paymentService.verifyMembershipPayment(100L, 1000L, request);

        assertNotNull(response);
        assertEquals("SUCCESS", response.getStatus());
        assertEquals("pay_rzp_777", response.getProviderPaymentId());
        assertEquals("ACTIVE", subscription.getStatus());
        verify(paymentRepository).save(pendingPayment);
        verify(subscriptionRepository).save(subscription);
    }

    @Test
    @DisplayName("verifyMembershipPayment: throws BadRequestException when signature is invalid")
    void verifyMembershipPayment_ThrowsBadRequest_WhenSignatureInvalid() {
        pendingPayment.setProviderOrderId("order_rzp_555");
        when(paymentRepository.findById(1000L)).thenReturn(Optional.of(pendingPayment));
        when(razorpayClientService.isConfigured()).thenReturn(true);
        when(razorpayClientService.verifyPaymentSignature("order_rzp_555", "pay_rzp_777", "invalid_sig")).thenReturn(false);

        VerifyPaymentRequest request = new VerifyPaymentRequest("order_rzp_555", "pay_rzp_777", "invalid_sig");
        assertThrows(BadRequestException.class, () ->
                paymentService.verifyMembershipPayment(100L, 1000L, request)
        );

        assertNotEquals(PaymentStatus.SUCCESS, pendingPayment.getStatus());
        assertNotEquals("ACTIVE", subscription.getStatus());
    }

    @Test
    @DisplayName("verifyMembershipPayment: IDOR protection throws AccessDeniedException when another user attempts verification")
    void verifyMembershipPayment_ThrowsAccessDenied_WhenUserDoesNotOwnPayment() {
        when(paymentRepository.findById(1000L)).thenReturn(Optional.of(pendingPayment));

        VerifyPaymentRequest request = new VerifyPaymentRequest("order_1", "pay_1", "sig_1");
        assertThrows(AccessDeniedException.class, () ->
                paymentService.verifyMembershipPayment(666L, 1000L, request)
        );
    }

    @Test
    @DisplayName("refundPayment: admin executes refund via Razorpay client and updates status to COMPLETED")
    void refundPayment_Succeeds_WhenAdminExecutes() {
        Payment completedPayment = new Payment(customer, subscription, new BigDecimal("59.00"), "INR", PaymentStatus.SUCCESS);
        completedPayment.setId(1001L);
        completedPayment.setProviderPaymentId("pay_rzp_777");

        when(userRepository.findById(1L)).thenReturn(Optional.of(admin));
        when(paymentRepository.findById(1001L)).thenReturn(Optional.of(completedPayment));
        when(razorpayClientService.isConfigured()).thenReturn(true);

        RazorpayRefundResponse refundResponse = new RazorpayRefundResponse();
        refundResponse.setId("rfnd_rzp_111");
        refundResponse.setPaymentId("pay_rzp_777");
        refundResponse.setAmount(5900L);
        refundResponse.setStatus("processed");
        when(razorpayClientService.createRefund(eq("pay_rzp_777"), eq(new BigDecimal("59.00")), eq("User requested cancellation"), any()))
                .thenReturn(refundResponse);
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));

        PaymentResponse response =
                paymentService.refundPayment(1001L, "User requested cancellation", 1L);

        assertNotNull(response);
        assertEquals("processed", response.getRefundStatus());
        assertEquals("rfnd_rzp_111", response.getProviderRefundId());
        assertEquals(new BigDecimal("59.00"), response.getRefundAmount());
        verify(paymentRepository).save(completedPayment);
    }

    @Test
    @DisplayName("refundPayment: non-admin user is rejected with AccessDeniedException")
    void refundPayment_ThrowsAccessDenied_WhenNonAdminAttempts() {
        when(userRepository.findById(100L)).thenReturn(Optional.of(customer));

        assertThrows(AccessDeniedException.class, () ->
                paymentService.refundPayment(1001L, "Unauthorized attempt", 100L)
        );
    }

    @Test
    @DisplayName("refundPayment: Super Admin with ROLE_SUPER_ADMIN executes refund successfully")
    void refundPayment_Succeeds_WhenSuperAdminExecutes() {
        Payment completedPayment = new Payment(customer, subscription, new BigDecimal("59.00"), "INR", PaymentStatus.SUCCESS);
        completedPayment.setId(1002L);
        completedPayment.setProviderPaymentId("pay_rzp_888");

        when(userRepository.findById(999L)).thenReturn(Optional.of(superAdmin));
        when(paymentRepository.findById(1002L)).thenReturn(Optional.of(completedPayment));
        when(razorpayClientService.isConfigured()).thenReturn(true);

        RazorpayRefundResponse refundResponse = new RazorpayRefundResponse();
        refundResponse.setId("rfnd_rzp_222");
        refundResponse.setStatus("processed");
        when(razorpayClientService.createRefund(eq("pay_rzp_888"), any(), any(), any()))
                .thenReturn(refundResponse);
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));

        PaymentResponse response = paymentService.refundPayment(1002L, "Super admin concession", 999L);

        assertNotNull(response);
        assertEquals("processed", response.getRefundStatus());
        assertEquals("rfnd_rzp_222", response.getProviderRefundId());
    }

    @Test
    @DisplayName("refundPayment: Never marks pending gateway refund as completed; preserves pending provider status")
    void refundPayment_PreservesPendingStatus_WhenProviderReturnsPending() {
        Payment completedPayment = new Payment(customer, subscription, new BigDecimal("59.00"), "INR", PaymentStatus.SUCCESS);
        completedPayment.setId(1003L);
        completedPayment.setProviderPaymentId("pay_rzp_999");

        when(userRepository.findById(1L)).thenReturn(Optional.of(admin));
        when(paymentRepository.findById(1003L)).thenReturn(Optional.of(completedPayment));
        when(razorpayClientService.isConfigured()).thenReturn(true);

        RazorpayRefundResponse refundResponse = new RazorpayRefundResponse();
        refundResponse.setId("rfnd_rzp_pending");
        refundResponse.setStatus("pending"); // Provider settlement is pending
        when(razorpayClientService.createRefund(eq("pay_rzp_999"), any(), any(), any()))
                .thenReturn(refundResponse);
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));

        PaymentResponse response = paymentService.refundPayment(1003L, "Pending bank settlement", 1L);

        assertNotNull(response);
        assertEquals("pending", response.getRefundStatus(), "Must NOT mark pending gateway refund as completed or processed");
        assertEquals("rfnd_rzp_pending", response.getProviderRefundId());
    }

    @Test
    @DisplayName("rejectPayment: non-admin user is rejected with AccessDeniedException")
    void rejectPayment_ThrowsAccessDenied_WhenNonAdminAttempts() {
        Payment pending = new Payment(customer, subscription, new BigDecimal("59.00"), "INR", PaymentStatus.PENDING);
        pending.setId(2001L);

        when(paymentRepository.findById(2001L)).thenReturn(Optional.of(pending));
        when(userRepository.findById(100L)).thenReturn(Optional.of(customer));

        assertThrows(AccessDeniedException.class, () ->
                paymentService.rejectPayment(2001L, "Unauthorized attempt", 100L)
        );
    }

    @Test
    @DisplayName("rejectPayment: Super Admin executes rejection successfully")
    void rejectPayment_Succeeds_WhenSuperAdminExecutes() {
        Payment pending = new Payment(customer, subscription, new BigDecimal("59.00"), "INR", PaymentStatus.PENDING);
        pending.setId(2002L);

        when(paymentRepository.findById(2002L)).thenReturn(Optional.of(pending));
        when(userRepository.findById(999L)).thenReturn(Optional.of(superAdmin));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));

        PaymentResponse response = paymentService.rejectPayment(2002L, "Invalid transaction proof", 999L);

        assertNotNull(response);
        assertEquals("FAILED", response.getStatus());
        assertEquals("CANCELLED", subscription.getStatus());
    }
}
