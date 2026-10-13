package com.letsmeet.repository;

import com.letsmeet.entity.MeetupCheckInLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MeetupCheckInLogRepository extends JpaRepository<MeetupCheckInLog, Long> {

    List<MeetupCheckInLog> findByMeetupIdOrderByTimestampDesc(Long meetupId);

    Page<MeetupCheckInLog> findByMeetupIdOrderByTimestampDesc(Long meetupId, Pageable pageable);

    List<MeetupCheckInLog> findByTicketIdOrderByTimestampDesc(Long ticketId);
}
