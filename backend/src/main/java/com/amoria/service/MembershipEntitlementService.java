package com.amoria.service;

import com.amoria.entity.SubscriptionPlan;

public interface MembershipEntitlementService {
    SubscriptionPlan getCurrentPlan(Long userId);
    int getMaxDailyLikes(Long userId);
    boolean hasPhotoShield(Long userId);
    boolean hasReadReceipts(Long userId);
    boolean hasConciergeService(Long userId);
    boolean canApplyBoost(Long userId, String boostType);
    void checkAndConsumeDailyLike(Long userId, Long targetUserId);
    long getTodayLikeCount(Long userId);
}
