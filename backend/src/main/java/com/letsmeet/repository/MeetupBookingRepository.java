package com.letsmeet.repository;

import com.letsmeet.entity.MeetupBooking;
import com.letsmeet.entity.enums.BookingStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface MeetupBookingRepository extends JpaRepository<MeetupBooking, Long> {

    Optional<MeetupBooking> findByBookingReference(String bookingReference);

    List<MeetupBooking> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<MeetupBooking> findByMeetupIdOrderByCreatedAtDesc(Long meetupId);

    @Query("SELECT b FROM MeetupBooking b WHERE b.user.id = :userId ORDER BY b.createdAt DESC")
    Page<MeetupBooking> findByUserIdPaged(@Param("userId") Long userId, Pageable pageable);

    @Query("SELECT COALESCE(SUM(b.quantity), 0) FROM MeetupBooking b " +
           "WHERE b.user.id = :userId AND b.meetup.id = :meetupId AND b.status IN ('PENDING', 'CONFIRMED')")
    int countActiveTicketsForUserInMeetup(@Param("userId") Long userId, @Param("meetupId") Long meetupId);

    List<MeetupBooking> findByStatusAndReservationExpiresAtBefore(BookingStatus status, LocalDateTime time);

    @Query("SELECT COALESCE(SUM(b.totalAmount), 0) FROM MeetupBooking b WHERE b.status = 'CONFIRMED'")
    BigDecimal calculateTotalConfirmedRevenue();

    @Query("SELECT COALESCE(SUM(b.totalAmount), 0) FROM MeetupBooking b WHERE b.meetup.id = :meetupId AND b.status = 'CONFIRMED'")
    BigDecimal calculateMeetupRevenue(@Param("meetupId") Long meetupId);

    @Query("SELECT COALESCE(SUM(b.quantity), 0) FROM MeetupBooking b WHERE b.status = 'CONFIRMED'")
    long countTotalTicketsSold();

    @Query("SELECT COALESCE(SUM(b.quantity), 0) FROM MeetupBooking b WHERE b.meetup.id = :meetupId AND b.status = 'CONFIRMED'")
    long countMeetupTicketsSold(@Param("meetupId") Long meetupId);

    long countByStatus(BookingStatus status);
}
