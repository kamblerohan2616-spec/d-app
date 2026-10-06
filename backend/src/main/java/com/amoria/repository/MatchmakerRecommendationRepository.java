package com.amoria.repository;

import com.amoria.entity.MatchmakerRecommendation;
import com.amoria.entity.enums.MatchmakerRecommendationStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MatchmakerRecommendationRepository extends JpaRepository<MatchmakerRecommendation, Long> {
    List<MatchmakerRecommendation> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<MatchmakerRecommendation> findByUserIdAndStatus(Long userId, MatchmakerRecommendationStatus status);
    Page<MatchmakerRecommendation> findByMatchmakerId(Long matchmakerId, Pageable pageable);
    boolean existsByUserIdAndCandidateId(Long userId, Long candidateId);
}
