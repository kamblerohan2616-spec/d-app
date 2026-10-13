package com.letsmeet.repository;

import com.letsmeet.entity.CallSession;
import com.letsmeet.entity.enums.CallStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface CallSessionRepository extends JpaRepository<CallSession, Long> {

    Optional<CallSession> findByCallUuid(String callUuid);

    @Query("SELECT c FROM CallSession c " +
           "JOIN FETCH c.caller " +
           "JOIN FETCH c.receiver " +
           "JOIN FETCH c.match " +
           "WHERE c.callUuid = :callUuid")
    Optional<CallSession> findByCallUuidWithDetails(@Param("callUuid") String callUuid);

    Page<CallSession> findByMatchIdOrderByCreatedAtDesc(Long matchId, Pageable pageable);

    @Query("SELECT c FROM CallSession c " +
           "WHERE (c.caller.id = :userId OR c.receiver.id = :userId) " +
           "AND c.status IN ('RINGING', 'ACCEPTED', 'CONNECTING', 'CONNECTED') " +
           "ORDER BY c.createdAt DESC")
    List<CallSession> findActiveCallsForUser(@Param("userId") Long userId);

    @Query("SELECT c FROM CallSession c " +
           "WHERE c.match.id = :matchId " +
           "AND c.status IN ('RINGING', 'ACCEPTED', 'CONNECTING', 'CONNECTED') " +
           "ORDER BY c.createdAt DESC")
    List<CallSession> findActiveCallsForMatch(@Param("matchId") Long matchId);

    @Query("SELECT c FROM CallSession c " +
           "WHERE c.status = 'RINGING' " +
           "AND c.createdAt < :cutoff")
    List<CallSession> findExpiredRingingCalls(@Param("cutoff") LocalDateTime cutoff);

    @Query("SELECT c FROM CallSession c " +
           "WHERE c.status = 'CONNECTED' " +
           "AND c.connectedAt IS NOT NULL " +
           "AND c.connectedAt < :cutoff")
    List<CallSession> findCallsExceedingDuration(@Param("cutoff") LocalDateTime cutoff);

    @Query("SELECT COUNT(c) FROM CallSession c " +
           "WHERE c.caller.id = :callerId " +
           "AND c.createdAt >= :since")
    long countRecentCallsInitiated(@Param("callerId") Long callerId, @Param("since") LocalDateTime since);

    boolean existsByCallerIdAndStatusIn(Long callerId, Collection<CallStatus> statuses);

    boolean existsByReceiverIdAndStatusIn(Long receiverId, Collection<CallStatus> statuses);
}
