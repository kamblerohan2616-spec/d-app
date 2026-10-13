package com.letsmeet.repository;

import com.letsmeet.entity.Report;
import com.letsmeet.entity.enums.ReportStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReportRepository extends JpaRepository<Report, Long> {
    Page<Report> findByStatus(ReportStatus status, Pageable pageable);
    List<Report> findByStatusOrderByCreatedAtDesc(ReportStatus status, Pageable pageable);
    long countByStatus(ReportStatus status);
    long countByReportedId(Long reportedId);
}
