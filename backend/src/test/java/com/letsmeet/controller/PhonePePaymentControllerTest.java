package com.letsmeet.controller;

import com.letsmeet.dto.request.PhonePeInitiateRequest;
import com.letsmeet.dto.response.ApiResponse;
import com.letsmeet.dto.response.PhonePeInitiateResponse;
import com.letsmeet.entity.*;
import com.letsmeet.entity.enums.Gender;
import com.letsmeet.entity.enums.PaymentStatus;
import com.letsmeet.repository.*;
import com.letsmeet.security.CustomUserDetails;
import com.letsmeet.service.payment.PhonePePaymentGatewayService;
import com.phonepe.sdk.pg.common.models.response.CallbackData;
import com.phonepe.sdk.pg.common.models.response.CallbackResponse;
import com.phonepe.sdk.pg.common.models.response.OrderStatusResponse;
import com.phonepe.sdk.pg.payments.v2.models.response.StandardCheckoutPayResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PhonePePaymentControllerTest {

    @Mock
    private PhonePePaymentGatewayService phonePeGatewayService;

    @Mock
    private PaymentRepository paymentRepository;

    @Mock
    private SubscriptionRepository subscriptionRepository;

    @Mock
    private SubscriptionPlanRepository planRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private UserProfileRepository profileRepository;

    @Mock
    private NotificationRepository notificationRepository;

    @Mock
    private AuditLogRepository auditLogRepository;

    @InjectMocks
    private PhonePePaymentController controller;

    private User sampleUser;
    private CustomUserDetails userDetails;
    private SubscriptionPlan samplePlan;
    private UserProfile sampleProfile;

    @BeforeEach
    void setUp() {
        sampleUser = new User();
        sampleUser.setId(101L);
        sampleUser.setEmail("alex@letsmeet.test");
        sampleUser.setFullName("Alex Johnson");

        userDetails = new CustomUserDetails(sampleUser);

        samplePlan = new SubscriptionPlan();
        samplePlan.setId(1L);
        samplePlan.setCode("PREMIUM");
        samplePlan.setName("Let's Meet Premium");
        samplePlan.setMonthlyPrice(BigDecimal.valueOf(499.00));
        samplePlan.setFemaleMonthlyPrice(BigDecimal.valueOf(99.00));
        samplePlan.setDurationDays(30);
        samplePlan.setIsActive(true);

        sampleProfile = new UserProfile();
        sampleProfile.setId(201L);
        sampleProfile.setUser(sampleUser);
        sampleProfile.setGender(Gender.MALE);

        ReflectionTestUtils.setField(controller, "frontendUrl", "https://letsmeet.tech");
        ReflectionTestUtils.setField(controller, "profileRepository", profileRepository);
        ReflectionTestUtils.setField(controller, "notificationRepository", notificationRepository);
    }

    @Test
    @DisplayName("1. Payment Initiation: Creates order on PhonePe and saves pending payment in database")
    void testInitiatePayment_Success() {
        when(userRepository.findById(101L)).thenReturn(Optional.of(sampleUser));
        when(planRepository.findByCode("PREMIUM")).thenReturn(Optional.of(samplePlan));
        when(profileRepository.findByUserId(101L)).thenReturn(Optional.of(sampleProfile));

        when(subscriptionRepository.save(any(Subscription.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(invocation -> {
            Payment p = invocation.getArgument(0);
            p.setId(501L);
            return p;
        });

        StandardCheckoutPayResponse mockPayResponse = new StandardCheckoutPayResponse(
                "PHPE_ORD_123456",
                "INITIATED",
                System.currentTimeMillis() + 900000,
                "https://mercury-uat.phonepe.com/transact/checkout?token=mock_token_abc"
        );

        when(phonePeGatewayService.initiatePayment(anyString(), eq(19900L), anyString(), anyString()))
                .thenReturn(mockPayResponse);

        PhonePeInitiateRequest req = new PhonePeInitiateRequest(1L, "PREMIUM", "MONTHLY");
        ResponseEntity<ApiResponse<PhonePeInitiateResponse>> response = controller.initiatePayment(userDetails, req);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue(response.getBody().isSuccess());

        PhonePeInitiateResponse data = response.getBody().getData();
        assertNotNull(data);
        assertEquals("PHPE_ORD_123456", data.getOrderId());
        assertEquals("https://mercury-uat.phonepe.com/transact/checkout?token=mock_token_abc", data.getRedirectUrl());
        assertEquals(BigDecimal.valueOf(199.00), data.getAmount());
        assertEquals("INR", data.getCurrency());

        verify(paymentRepository, atLeastOnce()).save(any(Payment.class));
        verify(subscriptionRepository, atLeastOnce()).save(any(Subscription.class));
    }

    @Test
    @DisplayName("2. Payment Status Check: Live PhonePe COMPLETED triggers automated Premium activation")
    void testGetPaymentStatus_Completed_ActivatesPremiumMembership() {
        Subscription sub = new Subscription(sampleUser, samplePlan, LocalDateTime.now(), LocalDateTime.now().plusDays(30));
        sub.setStatus("PENDING");

        Payment payment = new Payment(sampleUser, sub, BigDecimal.valueOf(499.00), "INR", PaymentStatus.PENDING);
        payment.setId(501L);
        payment.setProvider("PHONEPE");
        payment.setProviderOrderId("LTM1731195600000ABCD1234");
        payment.setProviderPaymentId("PHPE_ORD_123456");

        when(paymentRepository.findByProviderOrderId("LTM1731195600000ABCD1234")).thenReturn(Optional.of(payment));
        when(paymentRepository.transitionPaymentStatus(any(), any(), any(), any(), any(), any())).thenReturn(1);

        OrderStatusResponse mockStatus = new OrderStatusResponse();
        mockStatus.setOrderId("PHPE_ORD_123456");
        mockStatus.setMerchantOrderId("LTM1731195600000ABCD1234");
        mockStatus.setState("COMPLETED");
        mockStatus.setAmount(49900L);

        when(phonePeGatewayService.getOrderStatus("LTM1731195600000ABCD1234")).thenReturn(mockStatus);

        ResponseEntity<ApiResponse<Map<String, Object>>> response = controller.getPaymentStatus("LTM1731195600000ABCD1234", userDetails);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue(response.getBody().isSuccess());

        // Assert payment is SUCCESS
        assertEquals(PaymentStatus.SUCCESS, payment.getStatus());
        assertNotNull(payment.getCompletedAt());

        // Assert subscription is ACTIVE
        assertEquals("ACTIVE", sub.getStatus());
        assertTrue(sub.getCurrentPeriodEnd().isAfter(LocalDateTime.now()));

        verify(paymentRepository).transitionPaymentStatus(eq(501L), any(), any(), eq(PaymentStatus.SUCCESS), any(), any());
        verify(subscriptionRepository).save(sub);
        verify(notificationRepository).save(any(Notification.class));
        verify(auditLogRepository).save(any(AuditLog.class));
    }

    @Test
    @DisplayName("3. Payment Status Check: Live PhonePe FAILED updates payment and subscription to FAILED")
    void testGetPaymentStatus_Failed() {
        Subscription sub = new Subscription(sampleUser, samplePlan, LocalDateTime.now(), LocalDateTime.now().plusDays(30));
        sub.setStatus("PENDING");

        Payment payment = new Payment(sampleUser, sub, BigDecimal.valueOf(499.00), "INR", PaymentStatus.PENDING);
        payment.setId(502L);
        payment.setProvider("PHONEPE");
        payment.setProviderOrderId("LTM_FAIL_001");

        when(paymentRepository.findByProviderOrderId("LTM_FAIL_001")).thenReturn(Optional.of(payment));

        OrderStatusResponse mockStatus = new OrderStatusResponse();
        mockStatus.setOrderId("PHPE_ORD_FAIL_99");
        mockStatus.setMerchantOrderId("LTM_FAIL_001");
        mockStatus.setState("FAILED");

        when(phonePeGatewayService.getOrderStatus("LTM_FAIL_001")).thenReturn(mockStatus);

        ResponseEntity<ApiResponse<Map<String, Object>>> response = controller.getPaymentStatus("LTM_FAIL_001", userDetails);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(PaymentStatus.FAILED, payment.getStatus());
        assertEquals("FAILED", sub.getStatus());
        verify(paymentRepository).save(payment);
    }

    @Test
    @DisplayName("4. Webhook Authentication & Processing: Valid callback verifies live status and activates membership")
    void testHandleCallback_Success() {
        Subscription sub = new Subscription(sampleUser, samplePlan, LocalDateTime.now(), LocalDateTime.now().plusDays(30));
        sub.setStatus("PENDING");

        Payment payment = new Payment(sampleUser, sub, BigDecimal.valueOf(499.00), "INR", PaymentStatus.PENDING);
        payment.setId(503L);
        payment.setProvider("PHONEPE");
        payment.setProviderOrderId("LTM_WEBHOOK_001");

        when(paymentRepository.findByProviderOrderId("LTM_WEBHOOK_001")).thenReturn(Optional.of(payment));
        when(paymentRepository.transitionPaymentStatus(any(), any(), any(), any(), any(), any())).thenReturn(1);

        CallbackData callbackData = new CallbackData();
        callbackData.setOriginalMerchantOrderId("LTM_WEBHOOK_001");
        callbackData.setState("COMPLETED");

        CallbackResponse callbackResponse = new CallbackResponse("checkout.order.completed", callbackData);
        when(phonePeGatewayService.validateCallback(any(), anyString())).thenReturn(callbackResponse);

        // Verification with PhonePe Order Status API (Requirement #9)
        OrderStatusResponse liveStatus = new OrderStatusResponse();
        liveStatus.setOrderId("PHPE_TXN_VERIFIED_777");
        liveStatus.setMerchantOrderId("LTM_WEBHOOK_001");
        liveStatus.setState("COMPLETED");
        when(phonePeGatewayService.getOrderStatus("LTM_WEBHOOK_001")).thenReturn(liveStatus);

        String rawJson = "{\"event\":\"checkout.order.completed\",\"payload\":{\"originalMerchantOrderId\":\"LTM_WEBHOOK_001\"}}";
        ResponseEntity<Map<String, Object>> response = controller.handleCallback("Basic dXNlcjpwYXNz", rawJson);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("SUCCESS", response.getBody().get("status"));

        assertEquals(PaymentStatus.SUCCESS, payment.getStatus());
        assertEquals("PHPE_TXN_VERIFIED_777", payment.getTransactionId());
        assertEquals("ACTIVE", sub.getStatus());
    }

    @Test
    @DisplayName("5. Idempotency Check: Duplicate callback does not re-process or duplicate activate")
    void testHandleCallback_Duplicate_Idempotency() {
        Subscription sub = new Subscription(sampleUser, samplePlan, LocalDateTime.now(), LocalDateTime.now().plusDays(30));
        sub.setStatus("ACTIVE");

        Payment payment = new Payment(sampleUser, sub, BigDecimal.valueOf(499.00), "INR", PaymentStatus.SUCCESS);
        payment.setId(504L);
        payment.setProvider("PHONEPE");
        payment.setProviderOrderId("LTM_ALREADY_PAID_001");

        when(paymentRepository.findByProviderOrderId("LTM_ALREADY_PAID_001")).thenReturn(Optional.of(payment));

        CallbackData callbackData = new CallbackData();
        callbackData.setOriginalMerchantOrderId("LTM_ALREADY_PAID_001");
        callbackData.setState("COMPLETED");
        CallbackResponse callbackResponse = new CallbackResponse("checkout.order.completed", callbackData);
        when(phonePeGatewayService.validateCallback(any(), anyString())).thenReturn(callbackResponse);

        String rawJson = "{\"event\":\"checkout.order.completed\",\"payload\":{\"originalMerchantOrderId\":\"LTM_ALREADY_PAID_001\"}}";
        ResponseEntity<Map<String, Object>> response = controller.handleCallback("Basic dXNlcjpwYXNz", rawJson);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("SUCCESS", response.getBody().get("status"));
        assertEquals("Already processed", response.getBody().get("message"));

        // Verifies order status was not queried unnecessarily and sub was not touched
        verify(phonePeGatewayService, never()).getOrderStatus(anyString());
    }

    @Test
    @DisplayName("6. Webhook with Failed Payment: Records status as failed cleanly")
    void testHandleCallback_FailedPayment() {
        Subscription sub = new Subscription(sampleUser, samplePlan, LocalDateTime.now(), LocalDateTime.now().plusDays(30));
        sub.setStatus("PENDING");

        Payment payment = new Payment(sampleUser, sub, BigDecimal.valueOf(499.00), "INR", PaymentStatus.PENDING);
        payment.setId(505L);
        payment.setProvider("PHONEPE");
        payment.setProviderOrderId("LTM_WEBHOOK_FAIL");

        when(paymentRepository.findByProviderOrderId("LTM_WEBHOOK_FAIL")).thenReturn(Optional.of(payment));

        CallbackData callbackData = new CallbackData();
        callbackData.setOriginalMerchantOrderId("LTM_WEBHOOK_FAIL");
        callbackData.setState("FAILED");
        CallbackResponse callbackResponse = new CallbackResponse("checkout.order.failed", callbackData);
        when(phonePeGatewayService.validateCallback(any(), anyString())).thenReturn(callbackResponse);

        OrderStatusResponse liveStatus = new OrderStatusResponse();
        liveStatus.setOrderId("PHPE_TXN_FAIL_333");
        liveStatus.setMerchantOrderId("LTM_WEBHOOK_FAIL");
        liveStatus.setState("FAILED");
        when(phonePeGatewayService.getOrderStatus("LTM_WEBHOOK_FAIL")).thenReturn(liveStatus);

        String rawJson = "{\"event\":\"checkout.order.failed\",\"payload\":{\"originalMerchantOrderId\":\"LTM_WEBHOOK_FAIL\"}}";
        ResponseEntity<Map<String, Object>> response = controller.handleCallback("Basic dXNlcjpwYXNz", rawJson);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("RECORDED", response.getBody().get("status"));
        assertEquals(PaymentStatus.FAILED, payment.getStatus());
        assertEquals("FAILED", sub.getStatus());
    }

    @Test
    @DisplayName("7. Concurrency Lock: Atomic DB transition prevents duplicate activation under simultaneous race condition")
    void testHandleCallback_ConcurrentRaceCondition_AtomicDbLocking() {
        Subscription sub = new Subscription(sampleUser, samplePlan, LocalDateTime.now(), LocalDateTime.now().plusDays(30));
        sub.setStatus("PENDING");

        Payment payment = new Payment(sampleUser, sub, BigDecimal.valueOf(499.00), "INR", PaymentStatus.PENDING);
        payment.setId(506L);
        payment.setProvider("PHONEPE");
        payment.setProviderOrderId("LTM_RACE_001");

        when(paymentRepository.findByProviderOrderId("LTM_RACE_001")).thenReturn(Optional.of(payment));

        CallbackData callbackData = new CallbackData();
        callbackData.setOriginalMerchantOrderId("LTM_RACE_001");
        callbackData.setState("COMPLETED");
        CallbackResponse callbackResponse = new CallbackResponse("checkout.order.completed", callbackData);
        when(phonePeGatewayService.validateCallback(any(), anyString())).thenReturn(callbackResponse);

        OrderStatusResponse liveStatus = new OrderStatusResponse();
        liveStatus.setOrderId("PHPE_TXN_RACE_1");
        liveStatus.setMerchantOrderId("LTM_RACE_001");
        liveStatus.setState("COMPLETED");
        when(phonePeGatewayService.getOrderStatus("LTM_RACE_001")).thenReturn(liveStatus);

        // Simulate concurrent process having ALREADY updated the row in DB -> returns 0
        when(paymentRepository.transitionPaymentStatus(any(), any(), any(), any(), any(), any())).thenReturn(0);

        String rawJson = "{\"event\":\"checkout.order.completed\",\"payload\":{\"originalMerchantOrderId\":\"LTM_RACE_001\"}}";
        ResponseEntity<Map<String, Object>> response = controller.handleCallback("Basic dXNlcjpwYXNz", rawJson);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("SUCCESS", response.getBody().get("status"));

        // Subscription save and notification MUST NOT be called because another thread won the transition
        verify(subscriptionRepository, never()).save(sub);
        verify(notificationRepository, never()).save(any(Notification.class));
    }
}

