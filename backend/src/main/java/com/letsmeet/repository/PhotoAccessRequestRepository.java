package com.letsmeet.repository;

import com.letsmeet.entity.PhotoAccessRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PhotoAccessRequestRepository extends JpaRepository<PhotoAccessRequest, Long> {
    Optional<PhotoAccessRequest> findByRequesterIdAndOwnerId(Long requesterId, Long ownerId);
    boolean existsByRequesterIdAndOwnerIdAndStatus(Long requesterId, Long ownerId, String status);
    List<PhotoAccessRequest> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);
    List<PhotoAccessRequest> findByRequesterIdOrderByCreatedAtDesc(Long requesterId);
    void deleteByRequesterIdOrOwnerId(Long requesterId, Long ownerId);
}