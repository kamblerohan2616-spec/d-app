package com.letsmeet.repository;

import com.letsmeet.entity.Message;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface MessageRepository extends JpaRepository<Message, Long> {

    List<Message> findByMatchIdOrderByCreatedAtAsc(Long matchId);
    Page<Message> findByMatchIdOrderByCreatedAtDesc(Long matchId, Pageable pageable);

    @Query("SELECT COUNT(m) FROM Message m " +
           "WHERE m.match.id = :matchId " +
           "AND m.sender.id != :userId " +
           "AND m.isRead = false")
    long countUnreadMessagesInMatch(@Param("matchId") Long matchId, @Param("userId") Long userId);

    @Modifying
    @Query("UPDATE Message m SET m.isRead = true, m.readAt = :now " +
           "WHERE m.match.id = :matchId AND m.sender.id != :userId AND m.isRead = false")
    void markMessagesAsRead(@Param("matchId") Long matchId, @Param("userId") Long userId, @Param("now") LocalDateTime now);

    default List<Message> findMessagesByMatchId(Long matchId, Pageable pageable) {
        return findByMatchIdOrderByCreatedAtDesc(matchId, pageable).getContent();
    }

    default long countUnreadMessages(Long matchId, Long senderId) {
        return countUnreadMessagesInMatch(matchId, senderId);
    }

    default void markMessagesAsRead(Long matchId, Long otherUserId) {
        markMessagesAsRead(matchId, otherUserId, LocalDateTime.now());
    }

    long count();
}
