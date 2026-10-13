package com.letsmeet.repository;

import com.letsmeet.entity.Like;
import com.letsmeet.entity.enums.ActionType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LikeRepository extends JpaRepository<Like, Long> {
    Optional<Like> findBySenderIdAndReceiverId(Long senderId, Long receiverId);
    boolean existsBySenderIdAndReceiverId(Long senderId, Long receiverId);
    boolean existsBySenderIdAndReceiverIdAndActionType(Long senderId, Long receiverId, ActionType actionType);
    List<Like> findBySenderId(Long senderId);
    void deleteBySenderIdAndReceiverId(Long senderId, Long receiverId);

    @Query("SELECT l FROM Like l WHERE l.receiver.id = :userId AND l.actionType IN ('LIKE', 'SPECIAL_INTEREST') ORDER BY l.createdAt DESC")
    Page<Like> findIncomingLikes(@Param("userId") Long userId, Pageable pageable);

    @Query("SELECT l.receiver.id FROM Like l WHERE l.sender.id = :userId")
    List<Long> findInteractedUserIds(@Param("userId") Long userId);

    long countByReceiverIdAndActionTypeIn(Long receiverId, List<ActionType> actionTypes);

    default List<Like> findByUserId(Long userId) {
        return findBySenderId(userId);
    }

    default Optional<Like> findByUserIdAndTargetUserId(Long senderId, Long receiverId) {
        return findBySenderIdAndReceiverId(senderId, receiverId);
    }

    default boolean existsLikeBetween(Long senderId, Long receiverId, ActionType actionType) {
        return existsBySenderIdAndReceiverIdAndActionType(senderId, receiverId, actionType);
    }

    default void deleteByUserIdAndTargetUserId(Long senderId, Long receiverId) {
        deleteBySenderIdAndReceiverId(senderId, receiverId);
    }
}
