package com.letsmeet.repository;

import com.letsmeet.entity.MeetupTicket;
import com.letsmeet.entity.enums.TicketStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MeetupTicketRepository extends JpaRepository<MeetupTicket, Long> {

    Optional<MeetupTicket> findByTicketNumber(String ticketNumber);

    Optional<MeetupTicket> findByQrPayload(String qrPayload);

    List<MeetupTicket> findByBookingId(Long bookingId);

    List<MeetupTicket> findByMeetupIdOrderByCreatedAtDesc(Long meetupId);

    List<MeetupTicket> findByUserIdOrderByCreatedAtDesc(Long userId);

    @Query("SELECT t FROM MeetupTicket t WHERE t.user.id = :userId ORDER BY t.createdAt DESC")
    Page<MeetupTicket> findByUserIdPaged(@Param("userId") Long userId, Pageable pageable);

    @Query("SELECT t FROM MeetupTicket t WHERE t.meetup.id = :meetupId AND " +
           "(:status IS NULL OR t.status = :status) AND " +
           "(:search IS NULL OR LOWER(t.attendeeName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(t.attendeeEmail) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(t.ticketNumber) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<MeetupTicket> findAttendeesFiltered(
            @Param("meetupId") Long meetupId,
            @Param("status") TicketStatus status,
            @Param("search") String search,
            Pageable pageable
    );

    long countByMeetupIdAndStatus(Long meetupId, TicketStatus status);

    long countByStatus(TicketStatus status);

    @Query("SELECT COUNT(t) FROM MeetupTicket t WHERE t.status = 'CHECKED_IN'")
    long countTotalCheckIns();
}
