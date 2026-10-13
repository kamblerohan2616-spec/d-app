package com.letsmeet.repository;

import com.letsmeet.entity.UserConsent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserConsentRepository extends JpaRepository<UserConsent, Long> {
    List<UserConsent> findByUserIdOrderByConsentedAtDesc(Long userId);
    Optional<UserConsent> findTopByUserIdAndPolicyTypeOrderByConsentedAtDesc(Long userId, String policyType);
    boolean existsByUserIdAndPolicyTypeAndPolicyVersionAndIsConsentedTrue(Long userId, String policyType, String policyVersion);
}
