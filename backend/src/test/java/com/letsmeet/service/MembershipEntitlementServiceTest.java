package com.letsmeet.service;

import com.letsmeet.entity.DailyLikeUsage;
import com.letsmeet.entity.Subscription;
import com.letsmeet.entity.SubscriptionPlan;
import com.letsmeet.entity.User;
import com.letsmeet.exception.ForbiddenException;
import com.letsmeet.repository.DailyLikeUsageRepository;
import com.letsmeet.repository.SubscriptionPlanRepository;
import com.letsmeet.repository.SubscriptionRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MembershipEntitlementServiceTest {

    @Mock
    private SubscriptionRepository subscriptionRepository;
    @Mock
    private SubscriptionPlanRepository planRepository;
    @Mock
    private DailyLikeUsageRepository dailyLikeUsageRepository;

    @InjectMocks
    private DefaultMembershipEntitlementService entitlementService;

    private SubscriptionPlan freePlan;
    private SubscriptionPlan plusPlan;
    private SubscriptionPlan premiumPlan;
    private User testUser;

    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setId(10L);

        freePlan = new SubscriptionPlan("FREE", "The Explorer", BigDecimal.ZERO, BigDecimal.ZERO, 5);
        freePlan.setId(1L);

        plusPlan = new SubscriptionPlan("PLUS", "Curated Journey", new BigDecimal("29.00"), new BigDecimal("290.00"), 25);
        plusPlan.setId(2L);

        premiumPlan = new SubscriptionPlan("PREMIUM", "Concierge Match", new BigDecimal("59.00"), new BigDecimal("590.00"), 9999);
        premiumPlan.setId(3L);
    }

    @Test
    @DisplayName("Free user under limit (4 likes used) can like 5th profile")
    void freeUser_UnderLimit_Allowed() {
        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        when(subscriptionRepository.findActiveSubscription(eq(10L), any(LocalDateTime.class))).thenReturn(Optional.empty());
        when(planRepository.findByCode("FREE")).thenReturn(Optional.of(freePlan));
        when(dailyLikeUsageRepository.existsByUserIdAndTargetUserIdAndUsageDate(10L, 20L, today)).thenReturn(false);
        when(dailyLikeUsageRepository.countByUserIdAndUsageDate(10L, today)).thenReturn(4L);

        assertDoesNotThrow(() -> entitlementService.checkAndConsumeDailyLike(10L, 20L));
        verify(dailyLikeUsageRepository, times(1)).save(any(DailyLikeUsage.class));
    }

    @Test
    @DisplayName("Free user at limit (5 likes used) is rejected on 6th like")
    void freeUser_AtLimit_Rejected() {
        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        when(subscriptionRepository.findActiveSubscription(eq(10L), any(LocalDateTime.class))).thenReturn(Optional.empty());
        when(planRepository.findByCode("FREE")).thenReturn(Optional.of(freePlan));
        when(dailyLikeUsageRepository.existsByUserIdAndTargetUserIdAndUsageDate(10L, 21L, today)).thenReturn(false);
        when(dailyLikeUsageRepository.countByUserIdAndUsageDate(10L, today)).thenReturn(5L);

        ForbiddenException ex = assertThrows(ForbiddenException.class, () ->
                entitlementService.checkAndConsumeDailyLike(10L, 21L));
        assertTrue(ex.getMessage().contains("Daily like quota reached"));
        verify(dailyLikeUsageRepository, never()).save(any(DailyLikeUsage.class));
    }

    @Test
    @DisplayName("Liking the same target profile again today is idempotent and does not consume quota")
    void sameTarget_AlreadyLikedToday_Idempotent() {
        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        when(dailyLikeUsageRepository.existsByUserIdAndTargetUserIdAndUsageDate(10L, 20L, today)).thenReturn(true);

        assertDoesNotThrow(() -> entitlementService.checkAndConsumeDailyLike(10L, 20L));
        verify(dailyLikeUsageRepository, never()).save(any(DailyLikeUsage.class));
    }

    @Test
    @DisplayName("Paid PLUS plan allows up to 25 likes per day")
    void plusPlan_AllowsUpToConfiguredLimit() {
        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        Subscription plusSub = new Subscription(testUser, plusPlan, LocalDateTime.now().minusDays(1), LocalDateTime.now().plusDays(29));
        when(subscriptionRepository.findActiveSubscription(eq(10L), any(LocalDateTime.class))).thenReturn(Optional.of(plusSub));
        when(dailyLikeUsageRepository.existsByUserIdAndTargetUserIdAndUsageDate(10L, 30L, today)).thenReturn(false);
        when(dailyLikeUsageRepository.countByUserIdAndUsageDate(10L, today)).thenReturn(24L);

        assertDoesNotThrow(() -> entitlementService.checkAndConsumeDailyLike(10L, 30L));
        verify(dailyLikeUsageRepository, times(1)).save(any(DailyLikeUsage.class));
    }

    @Test
    @DisplayName("Premium plan with unlimited likes (9999) allows likes without limit check")
    void premiumPlan_UnlimitedLikes_Allowed() {
        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        Subscription premiumSub = new Subscription(testUser, premiumPlan, LocalDateTime.now().minusDays(1), LocalDateTime.now().plusDays(29));
        when(subscriptionRepository.findActiveSubscription(eq(10L), any(LocalDateTime.class))).thenReturn(Optional.of(premiumSub));
        when(dailyLikeUsageRepository.existsByUserIdAndTargetUserIdAndUsageDate(10L, 30L, today)).thenReturn(false);

        assertDoesNotThrow(() -> entitlementService.checkAndConsumeDailyLike(10L, 30L));
        verify(dailyLikeUsageRepository, times(1)).save(any(DailyLikeUsage.class));
        verify(dailyLikeUsageRepository, never()).countByUserIdAndUsageDate(any(), any());
    }

    @Test
    @DisplayName("Boost entitlement is granted to Premium/Elite and denied to Free")
    void boostEntitlement_ChecksCorrectTier() {
        when(subscriptionRepository.findActiveSubscription(eq(10L), any(LocalDateTime.class))).thenReturn(Optional.empty());
        when(planRepository.findByCode("FREE")).thenReturn(Optional.of(freePlan));
        assertFalse(entitlementService.canApplyBoost(10L, "STANDARD"));

        Subscription premiumSub = new Subscription(testUser, premiumPlan, LocalDateTime.now().minusDays(1), LocalDateTime.now().plusDays(29));
        when(subscriptionRepository.findActiveSubscription(eq(10L), any(LocalDateTime.class))).thenReturn(Optional.of(premiumSub));
        assertTrue(entitlementService.canApplyBoost(10L, "STANDARD"));
    }
}
