package com.letsmeet.repository;

import com.letsmeet.entity.UserVerification;
import com.letsmeet.entity.enums.VerificationStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserVerificationRepository extends JpaRepository<UserVerification, Long> {
    List<UserVerification> findByUserId(Long userId);
    Optional<UserVerification> findFirstByUserIdOrderByCreatedAtDesc(Long userId);
    Page<UserVerification> findByReviewStatus(VerificationStatus status, Pageable pageable);
    List<UserVerification> findByReviewStatusOrderByCreatedAtDesc(VerificationStatus status, Pageable pageable);
    long countByReviewStatus(VerificationStatus status);

    default List<UserVerification> findByStatusOrderByCreatedAtDesc(VerificationStatus status, Pageable pageable) {
        return findByReviewStatusOrderByCreatedAtDesc(status, pageable);
    }

    default long countByStatus(VerificationStatus status) {
        return countByReviewStatus(status);
    }
}
