package com.letsmeet.repository;

import com.letsmeet.entity.PrivacyRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PrivacyRequestRepository extends JpaRepository<PrivacyRequest, Long> {
    Optional<PrivacyRequest> findByRequestNumber(String requestNumber);
    List<PrivacyRequest> findByUserIdOrderByCreatedAtDesc(Long userId);
    Page<PrivacyRequest> findByStatusOrderByCreatedAtDesc(String status, Pageable pageable);
}
