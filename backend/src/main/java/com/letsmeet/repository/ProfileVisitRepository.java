package com.letsmeet.repository;

import com.letsmeet.entity.ProfileVisit;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ProfileVisitRepository extends JpaRepository<ProfileVisit, Long> {
    Optional<ProfileVisit> findByVisitorIdAndVisitedUserId(Long visitorId, Long visitedUserId);
    Page<ProfileVisit> findByVisitedUserIdOrderByVisitedAtDesc(Long visitedUserId, Pageable pageable);
    long countByVisitedUserId(Long visitedUserId);

    @Modifying
    @Query("DELETE FROM ProfileVisit p WHERE p.visitorId = :userId OR p.visitedUserId = :userId")
    void deleteByUserId(@Param("userId") Long userId);
}