package com.letsmeet.repository;

import com.letsmeet.entity.Payment;
import com.letsmeet.entity.enums.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {

    List<Payment> findByUserIdOrderByCreatedAtDesc(Long userId);

    Optional<Payment> findByProviderOrderId(String providerOrderId);

    Optional<Payment> findByProviderPaymentId(String providerPaymentId);

    Optional<Payment> findByTransactionId(String transactionId);

    @Query("SELECT COALESCE(SUM(p.amount), 0.0) FROM Payment p WHERE p.status = com.letsmeet.entity.enums.PaymentStatus.SUCCESS")
    BigDecimal calculateTotalSuccessfulRevenue();

    long countByStatus(PaymentStatus status);

    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.transaction.annotation.Transactional
    @Query("UPDATE Payment p SET p.status = :newStatus, p.completedAt = :now, p.transactionId = :txnId, p.updatedAt = :now WHERE p.id = :id AND (p.status = :expectedStatus1 OR p.status = :expectedStatus2)")
    int transitionPaymentStatus(
            @org.springframework.data.repository.query.Param("id") Long id,
            @org.springframework.data.repository.query.Param("expectedStatus1") PaymentStatus expectedStatus1,
            @org.springframework.data.repository.query.Param("expectedStatus2") PaymentStatus expectedStatus2,
            @org.springframework.data.repository.query.Param("newStatus") PaymentStatus newStatus,
            @org.springframework.data.repository.query.Param("txnId") String txnId,
            @org.springframework.data.repository.query.Param("now") java.time.LocalDateTime now
    );
}
