package com.amoria.repository;

import com.amoria.entity.ProfileVisit;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ProfileVisitRepository extends JpaRepository<ProfileVisit, Long> {
    Optional<ProfileVisit> findByVisitorIdAndVisitedUserId(Long visitorId, Long visitedUserId);
    Page<ProfileVisit> findByVisitedUserIdOrderByVisitedAtDesc(Long visitedUserId, Pageable pageable);
    long countByVisitedUserId(Long visitedUserId);
}