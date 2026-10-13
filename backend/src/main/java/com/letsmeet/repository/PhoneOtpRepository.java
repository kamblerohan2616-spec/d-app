package com.letsmeet.repository;

import com.letsmeet.entity.PhoneOtp;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Optional;

@Repository
public interface PhoneOtpRepository extends JpaRepository<PhoneOtp, Long> {
    Optional<PhoneOtp> findTopByPhoneNumberOrderByCreatedAtDesc(String phoneNumber);

    @Modifying
    @Query("DELETE FROM PhoneOtp o WHERE o.expiresAt < :now OR o.phoneNumber = :phone")
    void deleteExpiredOrByPhone(@Param("now") LocalDateTime now, @Param("phone") String phone);
}
