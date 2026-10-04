package com.amoria.service;

import com.amoria.dto.request.BoostRequest;
import com.amoria.dto.request.SubscribeRequest;
import com.amoria.dto.response.BoostResponse;
import com.amoria.dto.response.SubscriptionResponse;
import com.amoria.entity.Payment;
import com.amoria.entity.ProfileBoost;
import com.amoria.entity.Subscription;
import com.amoria.entity.SubscriptionPlan;
import com.amoria.entity.User;
import com.amoria.repository.PaymentRepository;
import com.amoria.repository.ProfileBoostRepository;
import com.amoria.repository.SubscriptionPlanRepository;
import com.amoria.repository.SubscriptionRepository;
import com.amoria.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class MembershipAndBoostTest {

    @Mock
    private SubscriptionPlanRepository planRepository;
    @Mock
    private SubscriptionRepository subscriptionRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private PaymentRepository paymentRepository;
    @Mock
    private ProfileBoostRepository boostRepository;
    @Mock
    private PaymentService paymentService;

    @InjectMocks
    private MembershipService membershipService;

    private User sampleUser;
    private SubscriptionPlan premiumPlan;

    @BeforeEach
    void setUp() {
        sampleUser = new User();
        sampleUser.setId(10L);
        sampleUser.setEmail("member@amoria.test");

        premiumPlan = new SubscriptionPlan("PREMIUM", "Concierge Match", new BigDecimal("59.00"), new BigDecimal("590.00"), 9999);
        premiumPlan.setId(2L);
    }

    @Test
    void getPlans_ReturnsAllAvailablePlans() {
        when(planRepository.findAll()).thenReturn(List.of(premiumPlan));

        List<SubscriptionPlan> plans = membershipService.getPlans();
        assertNotNull(plans);
        assertEquals(1, plans.size());
        assertEquals("Concierge Match", plans.get(0).getName());
    }

    @Test
    void subscribe_PaidPlan_CreatesSubscriptionInPendingStatus() {
        SubscribeRequest req = new SubscribeRequest(2L, "MONTHLY");

        when(userRepository.findById(10L)).thenReturn(Optional.of(sampleUser));
        when(planRepository.findById(2L)).thenReturn(Optional.of(premiumPlan));
        when(subscriptionRepository.findActiveSubscription(eq(10L), any())).thenReturn(Optional.empty());
        when(subscriptionRepository.save(any(Subscription.class))).thenAnswer(inv -> {
            Subscription s = inv.getArgument(0);
            s.setId(100L);
            return s;
        });
        when(paymentService.createPendingPayment(any(), any(), any(), any(), any(), any()))
                .thenReturn(new Payment());

        SubscriptionResponse res = membershipService.subscribe(10L, req);

        assertNotNull(res);
        assertEquals("PREMIUM", res.getPlanCode());
        // Paid plans must be PENDING until admin verifies payment
        assertEquals("PENDING", res.getStatus());
        verify(subscriptionRepository, times(1)).save(any(Subscription.class));
        // Payment must go through PaymentService, not directly to repository
        verify(paymentService, times(1)).createPendingPayment(any(), any(), any(), any(), any(), any());
        verify(paymentRepository, never()).save(any());
    }

    @Test
    void cancelSubscription_Success() {
        Subscription activeSub = new Subscription(sampleUser, premiumPlan, LocalDateTime.now(), LocalDateTime.now().plusDays(20));
        when(subscriptionRepository.findActiveSubscription(eq(10L), any())).thenReturn(Optional.of(activeSub));

        membershipService.cancelSubscription(10L);

        assertEquals("CANCELLED", activeSub.getStatus());
        verify(subscriptionRepository, times(1)).save(activeSub);
    }

    @Test
    void applyBoost_CreatesActiveBoostRecord() {
        BoostService boostService = new BoostService(boostRepository, userRepository);
        when(userRepository.findById(10L)).thenReturn(Optional.of(sampleUser));
        when(boostRepository.save(any(ProfileBoost.class))).thenAnswer(inv -> {
            ProfileBoost b = inv.getArgument(0);
            b.setId(55L);
            return b;
        });

        BoostRequest req = new BoostRequest("SUPER_BOOST", 48);
        BoostResponse res = boostService.applyBoost(10L, req);

        assertNotNull(res);
        assertEquals(55L, res.getId());
        assertEquals("SUPER_BOOST", res.getBoostType());
        assertEquals(48, res.getDurationHours());
        assertTrue(res.isActive());
        verify(boostRepository, times(1)).save(any(ProfileBoost.class));
    }
}
