package com.letsmeet.repository;

import com.letsmeet.entity.DailyLikeUsage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;

@Repository
public interface DailyLikeUsageRepository extends JpaRepository<DailyLikeUsage, Long> {
    long countByUserIdAndUsageDate(Long userId, LocalDate usageDate);
    boolean existsByUserIdAndTargetUserIdAndUsageDate(Long userId, Long targetUserId, LocalDate usageDate);
}
