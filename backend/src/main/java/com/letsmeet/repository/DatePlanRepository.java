package com.letsmeet.repository;

import com.letsmeet.entity.DatePlan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DatePlanRepository extends JpaRepository<DatePlan, Long> {
    List<DatePlan> findByMatchIdOrderByCreatedAtDesc(Long matchId);
    Optional<DatePlan> findTopByMatchIdOrderByCreatedAtDesc(Long matchId);

    @Query("SELECT d FROM DatePlan d WHERE d.proposerId = :userId OR d.recipientId = :userId ORDER BY d.proposedDate DESC")
    List<DatePlan> findAllForUser(@Param("userId") Long userId);
}