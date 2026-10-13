package com.letsmeet.repository;

import com.letsmeet.entity.MatchmakerRequest;
import com.letsmeet.entity.enums.MatchmakerRequestStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MatchmakerRequestRepository extends JpaRepository<MatchmakerRequest, Long> {
    List<MatchmakerRequest> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<MatchmakerRequest> findTopByUserIdOrderByCreatedAtDesc(Long userId);
    Page<MatchmakerRequest> findByStatus(MatchmakerRequestStatus status, Pageable pageable);
    Page<MatchmakerRequest> findByMatchmakerId(Long matchmakerId, Pageable pageable);
}
