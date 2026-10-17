package com.letsmeet.repository;

import com.letsmeet.entity.ConnectionRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ConnectionRequestRepository extends JpaRepository<ConnectionRequest, Long> {
    boolean existsBySenderIdAndReceiverId(Long senderId, Long receiverId);
    Optional<ConnectionRequest> findBySenderIdAndReceiverId(Long senderId, Long receiverId);
    long countBySenderId(Long senderId);
    long countBySenderIdAndFreeRequestTrue(Long senderId);

    @Query("SELECT COUNT(c) FROM ConnectionRequest c WHERE c.sender.id = :senderId")
    long countConnectionsBySender(@Param("senderId") Long senderId);
}
