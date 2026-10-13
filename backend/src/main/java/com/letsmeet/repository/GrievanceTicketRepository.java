package com.letsmeet.repository;

import com.letsmeet.entity.GrievanceTicket;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface GrievanceTicketRepository extends JpaRepository<GrievanceTicket, Long> {
    Optional<GrievanceTicket> findByTicketNumber(String ticketNumber);
    List<GrievanceTicket> findByUserIdOrderByCreatedAtDesc(Long userId);
    Page<GrievanceTicket> findByStatusOrderByCreatedAtDesc(String status, Pageable pageable);
    long countByStatus(String status);
}
