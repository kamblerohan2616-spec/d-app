package com.letsmeet.repository;

import com.letsmeet.entity.User;
import com.letsmeet.entity.enums.UserStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    Optional<User> findByUuid(String uuid);
    Optional<User> findByPhoneNumber(String phoneNumber);
    boolean existsByEmail(String email);
    boolean existsByPhoneNumber(String phoneNumber);

    long countByStatus(UserStatus status);
    long countByIdentityVerified(Boolean verified);
    default long countByIsVerifiedTrue() { return countByIdentityVerified(true); }

    @Query("SELECT u FROM User u WHERE u.isDeleted = false AND (:status IS NULL OR u.status = :status)")
    Page<User> findUsersFiltered(@Param("status") UserStatus status, Pageable pageable);
}
