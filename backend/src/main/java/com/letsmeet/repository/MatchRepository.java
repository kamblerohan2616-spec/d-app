package com.letsmeet.repository;

import com.letsmeet.entity.Match;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface MatchRepository extends JpaRepository<Match, Long> {

    @Query("SELECT m FROM Match m " +
           "WHERE (m.userOne.id = :userId OR m.userTwo.id = :userId) " +
           "AND m.isActive = true " +
           "ORDER BY m.matchedAt DESC")
    Page<Match> findActiveMatchesByUserId(@Param("userId") Long userId, Pageable pageable);

    @Query("SELECT m FROM Match m " +
           "WHERE ((m.userOne.id = :u1 AND m.userTwo.id = :u2) " +
           "   OR (m.userOne.id = :u2 AND m.userTwo.id = :u1)) " +
           "AND m.isActive = true")
    Optional<Match> findActiveMatchBetweenUsers(@Param("u1") Long u1, @Param("u2") Long u2);

    @Query("SELECT CASE WHEN COUNT(m) > 0 THEN true ELSE false END FROM Match m " +
           "WHERE ((m.userOne.id = :u1 AND m.userTwo.id = :u2) " +
           "   OR (m.userOne.id = :u2 AND m.userTwo.id = :u1)) " +
           "AND m.isActive = true")
    boolean existsActiveMatch(@Param("u1") Long u1, @Param("u2") Long u2);

    long countByIsActiveTrue();

    default java.util.List<Match> findAllActiveMatchesForUser(Long userId) {
        return findActiveMatchesByUserId(userId, Pageable.unpaged()).getContent();
    }

    default Optional<Match> findBetweenUsers(Long u1, Long u2) {
        return findActiveMatchBetweenUsers(u1, u2);
    }
}
