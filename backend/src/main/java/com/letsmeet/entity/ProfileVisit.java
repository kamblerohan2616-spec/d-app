package com.letsmeet.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "profile_visits", indexes = {
        @Index(name = "idx_visits_visited_user", columnList = "visited_user_id"),
        @Index(name = "idx_visits_visitor", columnList = "visitor_id")
}, uniqueConstraints = {
        @UniqueConstraint(name = "uk_visitor_visited", columnNames = {"visitor_id", "visited_user_id"})
})
public class ProfileVisit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "visitor_id", nullable = false)
    private Long visitorId;

    @Column(name = "visited_user_id", nullable = false)
    private Long visitedUserId;

    @Column(name = "visit_count", nullable = false)
    private Integer visitCount = 1;

    @Column(name = "visited_at", nullable = false)
    private LocalDateTime visitedAt = LocalDateTime.now();

    public ProfileVisit() {}

    public ProfileVisit(Long visitorId, Long visitedUserId) {
        this.visitorId = visitorId;
        this.visitedUserId = visitedUserId;
        this.visitCount = 1;
        this.visitedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getVisitorId() { return visitorId; }
    public void setVisitorId(Long visitorId) { this.visitorId = visitorId; }

    public Long getVisitedUserId() { return visitedUserId; }
    public void setVisitedUserId(Long visitedUserId) { this.visitedUserId = visitedUserId; }

    public Integer getVisitCount() { return visitCount; }
    public void setVisitCount(Integer visitCount) { this.visitCount = visitCount; }

    public LocalDateTime getVisitedAt() { return visitedAt; }
    public void setVisitedAt(LocalDateTime visitedAt) { this.visitedAt = visitedAt; }
}