package com.letsmeet.service;

import com.letsmeet.dto.request.BoostRequest;
import com.letsmeet.dto.request.SubscribeRequest;
import com.letsmeet.dto.response.BoostResponse;
import com.letsmeet.dto.response.SubscriptionResponse;
import com.letsmeet.entity.Payment;
import com.letsmeet.entity.ProfileBoost;
import com.letsmeet.entity.Subscription;
import com.letsmeet.entity.SubscriptionPlan;
import com.letsmeet.entity.User;
import com.letsmeet.exception.BadRequestException;
import com.letsmeet.exception.ForbiddenException;
import com.letsmeet.repository.PaymentRepository;
import com.letsmeet.repository.ProfileBoostRepository;
import com.letsmeet.repository.SubscriptionPlanRepository;
import com.letsmeet.repository.SubscriptionRepository;
import com.letsmeet.repository.UserProfileRepository;
import com.letsmeet.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.Instant;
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
    @Mock
    private MembershipEntitlementService entitlementService;
    @Mock
    private UserProfileRepository profileRepository;

    @InjectMocks
    private MembershipService membershipService;

    private User sampleUser;
    private SubscriptionPlan premiumPlan;

    @BeforeEach
    void setUp() {
        sampleUser = new User();
        sampleUser.setId(10L);
        sampleUser.setEmail("member@letsmeet.test");
        sampleUser.setVerified(true);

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
        when(subscriptionRepository.save(any(Subscription.class))).thenAnswer(inv -> {
            Subscription s = inv.getArgument(0);
            s.setId(100L);
            return s;
        });
        when(paymentService.initiateMembershipOrder(any(), any(), any(), any()))
                .thenReturn(new Payment());

        SubscriptionResponse res = membershipService.subscribe(10L, req);

        assertNotNull(res);
        assertEquals("PREMIUM", res.getPlanCode());
        // Paid plans must be PENDING until payment is verified
        assertEquals("PENDING", res.getStatus());
        verify(subscriptionRepository, times(1)).save(any(Subscription.class));
        // Payment must go through PaymentService genuine order creation, not directly to repository
        verify(paymentService, times(1)).initiateMembershipOrder(any(), any(), any(), any());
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
    @DisplayName("applyBoost: Entitled verified user activates boost with server-enforced duration")
    void applyBoost_CreatesActiveBoostRecord() {
        BoostService boostService = new BoostService(boostRepository, userRepository, entitlementService);
        when(userRepository.findById(10L)).thenReturn(Optional.of(sampleUser));
        when(boostRepository.hasActiveBoost(eq(10L), any(Instant.class))).thenReturn(false);
        when(entitlementService.canApplyBoost(10L, "SUPER_BOOST")).thenReturn(true);
        when(boostRepository.save(any(ProfileBoost.class))).thenAnswer(inv -> {
            ProfileBoost b = inv.getArgument(0);
            b.setId(55L);
            return b;
        });

        BoostRequest req = new BoostRequest("SUPER_BOOST", 1000); // Attempt arbitrary 1000 hours
        BoostResponse res = boostService.applyBoost(10L, req);

        assertNotNull(res);
        assertEquals(55L, res.getId());
        assertEquals("SUPER_BOOST", res.getBoostType());
        // Duration must be locked to server configuration (48h for SUPER_BOOST)
        assertEquals(48, res.getDurationHours());
        assertTrue(res.isActive());
        verify(boostRepository, times(1)).save(any(ProfileBoost.class));
    }

    @Test
    @DisplayName("applyBoost: Unverified user cannot activate profile boost")
    void applyBoost_UnverifiedUser_ThrowsForbidden() {
        sampleUser.setVerified(false);
        BoostService boostService = new BoostService(boostRepository, userRepository, entitlementService);
        when(userRepository.findById(10L)).thenReturn(Optional.of(sampleUser));

        BoostRequest req = new BoostRequest("STANDARD", 24);
        assertThrows(ForbiddenException.class, () -> boostService.applyBoost(10L, req));
    }

    @Test
    @DisplayName("applyBoost: Free tier user without boost entitlement is rejected")
    void applyBoost_NotEntitled_ThrowsForbidden() {
        BoostService boostService = new BoostService(boostRepository, userRepository, entitlementService);
        when(userRepository.findById(10L)).thenReturn(Optional.of(sampleUser));
        when(boostRepository.hasActiveBoost(eq(10L), any(Instant.class))).thenReturn(false);
        when(entitlementService.canApplyBoost(10L, "STANDARD")).thenReturn(false);

        BoostRequest req = new BoostRequest("STANDARD", 24);
        assertThrows(ForbiddenException.class, () -> boostService.applyBoost(10L, req));
    }

    @Test
    @DisplayName("applyBoost: Active boost already running prevents duplicate stacking")
    void applyBoost_AlreadyActive_ThrowsBadRequest() {
        BoostService boostService = new BoostService(boostRepository, userRepository, entitlementService);
        when(userRepository.findById(10L)).thenReturn(Optional.of(sampleUser));
        when(boostRepository.hasActiveBoost(eq(10L), any(Instant.class))).thenReturn(true);

        BoostRequest req = new BoostRequest("STANDARD", 24);
        assertThrows(BadRequestException.class, () -> boostService.applyBoost(10L, req));
    }
}
