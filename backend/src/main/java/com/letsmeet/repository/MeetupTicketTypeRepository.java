package com.letsmeet.repository;

import com.letsmeet.entity.MeetupTicketType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MeetupTicketTypeRepository extends JpaRepository<MeetupTicketType, Long> {

    List<MeetupTicketType> findByMeetupIdOrderBySortOrderAsc(Long meetupId);

    List<MeetupTicketType> findByMeetupIdAndIsActiveTrueOrderBySortOrderAsc(Long meetupId);

    @Modifying
    @Query("UPDATE MeetupTicketType t SET t.availableQuantity = t.availableQuantity - :qty WHERE t.id = :id AND t.availableQuantity >= :qty")
    int decrementAvailableQuantity(@Param("id") Long id, @Param("qty") int qty);

    @Modifying
    @Query("UPDATE MeetupTicketType t SET t.availableQuantity = t.availableQuantity + :qty WHERE t.id = :id")
    int incrementAvailableQuantity(@Param("id") Long id, @Param("qty") int qty);
}
