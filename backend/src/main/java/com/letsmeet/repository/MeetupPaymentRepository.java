package com.letsmeet.repository;

import com.letsmeet.entity.MeetupPayment;
import com.letsmeet.entity.enums.MeetupPaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MeetupPaymentRepository extends JpaRepository<MeetupPayment, Long> {

    Optional<MeetupPayment> findByPaymentReference(String paymentReference);

    List<MeetupPayment> findByBookingId(Long bookingId);

    Optional<MeetupPayment> findByProviderOrderId(String providerOrderId);

    Optional<MeetupPayment> findByProviderPaymentId(String providerPaymentId);

    List<MeetupPayment> findByStatus(MeetupPaymentStatus status);
}
