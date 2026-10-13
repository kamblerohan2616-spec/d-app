package com.letsmeet.repository;

import com.letsmeet.entity.MeetupRefund;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface MeetupRefundRepository extends JpaRepository<MeetupRefund, Long> {

    List<MeetupRefund> findByBookingId(Long bookingId);

    java.util.Optional<MeetupRefund> findByProviderRefundId(String providerRefundId);

    @Query("SELECT COALESCE(SUM(r.refundAmount), 0) FROM MeetupRefund r WHERE r.status = 'SUCCESS'")
    BigDecimal calculateTotalRefundedAmount();
}
