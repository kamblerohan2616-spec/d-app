package com.letsmeet.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "profile_boosts", indexes = {
        @Index(name = "idx_boost_user_active", columnList = "user_id, active, end_time")
})
public class ProfileBoost {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "boost_type", nullable = false, length = 50)
    private String boostType = "STANDARD";

    @Column(name = "duration_hours", nullable = false)
    private int durationHours = 24;

    @Column(name = "start_time", nullable = false)
    private Instant startTime = Instant.now();

    @Column(name = "end_time", nullable = false)
    private Instant endTime;

    @Column(name = "active", nullable = false)
    private boolean active = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public ProfileBoost() {}

    public ProfileBoost(User user, String boostType, int durationHours) {
        this.user = user;
        this.boostType = boostType != null ? boostType : "STANDARD";
        this.durationHours = durationHours > 0 ? durationHours : 24;
        this.startTime = Instant.now();
        this.endTime = this.startTime.plusSeconds((long) this.durationHours * 3600);
        this.active = true;
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getBoostType() { return boostType; }
    public void setBoostType(String boostType) { this.boostType = boostType; }

    public int getDurationHours() { return durationHours; }
    public void setDurationHours(int durationHours) { this.durationHours = durationHours; }

    public Instant getStartTime() { return startTime; }
    public void setStartTime(Instant startTime) { this.startTime = startTime; }

    public Instant getEndTime() { return endTime; }
    public void setEndTime(Instant endTime) { this.endTime = endTime; }

    public boolean isActive() {
        return active && endTime != null && endTime.isAfter(Instant.now());
    }

    public void setActive(boolean active) { this.active = active; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
