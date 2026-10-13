package com.letsmeet.repository;

import com.letsmeet.entity.Meetup;
import com.letsmeet.entity.enums.MeetupStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface MeetupRepository extends JpaRepository<Meetup, Long> {

    Optional<Meetup> findBySlug(String slug);

    boolean existsBySlug(String slug);

    @Query("SELECT m FROM Meetup m WHERE m.status = :status AND m.endDateTime > :now ORDER BY m.startDateTime ASC")
    List<Meetup> findUpcomingPublished(@Param("status") MeetupStatus status, @Param("now") LocalDateTime now);

    @Query("SELECT m FROM Meetup m WHERE " +
           "(:status IS NULL OR m.status = :status) AND " +
           "(:categoryCode IS NULL OR m.categoryCode = :categoryCode) AND " +
           "(:city IS NULL OR LOWER(m.city) = LOWER(:city)) AND " +
           "(:fromDate IS NULL OR m.startDateTime >= :fromDate) AND " +
           "(:toDate IS NULL OR m.startDateTime <= :toDate) AND " +
           "(:search IS NULL OR LOWER(m.title) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(m.venueName) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Meetup> findMeetupsFiltered(
            @Param("status") MeetupStatus status,
            @Param("categoryCode") String categoryCode,
            @Param("city") String city,
            @Param("fromDate") LocalDateTime fromDate,
            @Param("toDate") LocalDateTime toDate,
            @Param("search") String search,
            Pageable pageable
    );

    @Modifying
    @Query("UPDATE Meetup m SET m.remainingCapacity = m.remainingCapacity - :qty WHERE m.id = :id AND m.remainingCapacity >= :qty")
    int decrementCapacity(@Param("id") Long id, @Param("qty") int qty);

    @Modifying
    @Query("UPDATE Meetup m SET m.remainingCapacity = m.remainingCapacity + :qty WHERE m.id = :id")
    int incrementCapacity(@Param("id") Long id, @Param("qty") int qty);

    long countByStatus(MeetupStatus status);

    @Query("SELECT COUNT(m) FROM Meetup m WHERE m.startDateTime > :now AND m.status != 'CANCELLED'")
    long countUpcomingMeetups(@Param("now") LocalDateTime now);

    @Query("SELECT COUNT(m) FROM Meetup m WHERE m.endDateTime <= :now AND m.status != 'CANCELLED'")
    long countCompletedMeetups(@Param("now") LocalDateTime now);
}
