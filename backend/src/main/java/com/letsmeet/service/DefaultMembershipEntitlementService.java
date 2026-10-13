package com.letsmeet.service;

import com.letsmeet.entity.DailyLikeUsage;
import com.letsmeet.entity.Subscription;
import com.letsmeet.entity.SubscriptionPlan;
import com.letsmeet.exception.ForbiddenException;
import com.letsmeet.repository.DailyLikeUsageRepository;
import com.letsmeet.repository.SubscriptionPlanRepository;
import com.letsmeet.repository.SubscriptionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.Optional;

@Service
public class DefaultMembershipEntitlementService implements MembershipEntitlementService {

    private final SubscriptionRepository subscriptionRepository;
    private final SubscriptionPlanRepository planRepository;
    private final DailyLikeUsageRepository dailyLikeUsageRepository;

    private static final SubscriptionPlan FALLBACK_FREE_PLAN =
            new SubscriptionPlan("FREE", "The Explorer", BigDecimal.ZERO, BigDecimal.ZERO, 5);

    public DefaultMembershipEntitlementService(SubscriptionRepository subscriptionRepository,
                                              SubscriptionPlanRepository planRepository,
                                              DailyLikeUsageRepository dailyLikeUsageRepository) {
        this.subscriptionRepository = subscriptionRepository;
        this.planRepository = planRepository;
        this.dailyLikeUsageRepository = dailyLikeUsageRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public SubscriptionPlan getCurrentPlan(Long userId) {
        Optional<Subscription> activeOpt = subscriptionRepository.findActiveSubscription(userId, LocalDateTime.now());
        if (activeOpt.isPresent() && activeOpt.get().getPlan() != null) {
            return activeOpt.get().getPlan();
        }

        return planRepository.findByCode("FREE")
                .orElse(FALLBACK_FREE_PLAN);
    }

    @Override
    @Transactional(readOnly = true)
    public int getMaxDailyLikes(Long userId) {
        SubscriptionPlan plan = getCurrentPlan(userId);
        Integer maxLikes = plan.getMaxDailyLikes();
        return maxLikes != null ? maxLikes : 5;
    }

    @Override
    @Transactional(readOnly = true)
    public boolean hasPhotoShield(Long userId) {
        SubscriptionPlan plan = getCurrentPlan(userId);
        return Boolean.TRUE.equals(plan.getHasPhotoShield());
    }

    @Override
    @Transactional(readOnly = true)
    public boolean hasReadReceipts(Long userId) {
        SubscriptionPlan plan = getCurrentPlan(userId);
        return Boolean.TRUE.equals(plan.getHasReadReceipts());
    }

    @Override
    @Transactional(readOnly = true)
    public boolean hasConciergeService(Long userId) {
        SubscriptionPlan plan = getCurrentPlan(userId);
        return Boolean.TRUE.equals(plan.getHasConciergeService());
    }

    @Override
    @Transactional(readOnly = true)
    public boolean canApplyBoost(Long userId, String boostType) {
        SubscriptionPlan plan = getCurrentPlan(userId);
        String code = plan.getCode();
        return "PREMIUM".equalsIgnoreCase(code) || "ELITE".equalsIgnoreCase(code)
                || Boolean.TRUE.equals(plan.getHasConciergeService());
    }

    @Override
    @Transactional
    public void checkAndConsumeDailyLike(Long userId, Long targetUserId) {
        LocalDate today = LocalDate.now(ZoneOffset.UTC);

        // If user already liked this target today, it is idempotent and does not consume quota again
        if (dailyLikeUsageRepository.existsByUserIdAndTargetUserIdAndUsageDate(userId, targetUserId, today)) {
            return;
        }

        int maxLikes = getMaxDailyLikes(userId);
        // If maxLikes >= 9999 or negative, it is considered unlimited
        if (maxLikes < 9999 && maxLikes >= 0) {
            long usedToday = dailyLikeUsageRepository.countByUserIdAndUsageDate(userId, today);
            if (usedToday >= maxLikes) {
                throw new ForbiddenException("Daily like quota reached (" + maxLikes + " likes/day). Upgrade to Let's Meet Plus or Premium for more daily likes.");
            }
        }

        // Record usage for today (cannot be reset by unliking)
        dailyLikeUsageRepository.save(new DailyLikeUsage(userId, targetUserId, today));
    }

    @Override
    @Transactional(readOnly = true)
    public long getTodayLikeCount(Long userId) {
        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        return dailyLikeUsageRepository.countByUserIdAndUsageDate(userId, today);
    }
}
