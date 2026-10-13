package com.letsmeet.repository;

import com.letsmeet.entity.Block;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BlockRepository extends JpaRepository<Block, Long> {
    Optional<Block> findByBlockerIdAndBlockedId(Long blockerId, Long blockedId);
    boolean existsByBlockerIdAndBlockedId(Long blockerId, Long blockedId);
    void deleteByBlockerIdAndBlockedId(Long blockerId, Long blockedId);

    @Query("SELECT b.blocked.id FROM Block b WHERE b.blocker.id = :userId")
    List<Long> findBlockedUserIds(@Param("userId") Long userId);

    @Query("SELECT b.blocker.id FROM Block b WHERE b.blocked.id = :userId")
    List<Long> findBlockerUserIds(@Param("userId") Long userId);

    @Query("SELECT CASE WHEN COUNT(b) > 0 THEN true ELSE false END FROM Block b " +
           "WHERE (b.blocker.id = :u1 AND b.blocked.id = :u2) " +
           "   OR (b.blocker.id = :u2 AND b.blocked.id = :u1)")
    boolean isBlockedEitherDirection(@Param("u1") Long u1, @Param("u2") Long u2);

    Page<Block> findByBlockerId(Long blockerId, Pageable pageable);

    default List<Long> findAllBlockedUserIdsForUser(Long userId) {
        List<Long> list = new java.util.ArrayList<>(findBlockedUserIds(userId));
        list.addAll(findBlockerUserIds(userId));
        return list;
    }

    default boolean isBlocked(Long u1, Long u2) {
        return isBlockedEitherDirection(u1, u2);
    }

    default List<Block> findByBlockerId(Long blockerId) {
        return findByBlockerId(blockerId, Pageable.unpaged()).getContent();
    }
}
