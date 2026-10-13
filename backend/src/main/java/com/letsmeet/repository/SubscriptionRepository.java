package com.letsmeet.repository;

import com.letsmeet.entity.Subscription;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Optional;

@Repository
public interface SubscriptionRepository extends JpaRepository<Subscription, Long> {
    Optional<Subscription> findFirstByUserIdAndStatusOrderByCreatedAtDesc(Long userId, String status);

    @Query("SELECT s FROM Subscription s " +
           "WHERE s.user.id = :userId AND s.status = 'ACTIVE' AND s.currentPeriodEnd > :now")
    Optional<Subscription> findActiveSubscription(Long userId, LocalDateTime now);

    long countByStatus(String status);
}
