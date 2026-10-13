package com.letsmeet.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "meetup_check_in_logs", indexes = {
        @Index(name = "idx_checkin_ticket", columnList = "ticket_id"),
        @Index(name = "idx_checkin_meetup", columnList = "meetup_id")
})
public class MeetupCheckInLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ticket_id", nullable = false)
    private MeetupTicket ticket;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "meetup_id", nullable = false)
    private Meetup meetup;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "operator_user_id", nullable = false)
    private User operatorUser;

    @Column(nullable = false, length = 20)
    private String method; // QR_SCAN, MANUAL_ENTRY

    @Column(nullable = false, length = 30)
    private String status; // SUCCESS, ALREADY_CHECKED_IN, INVALID_MEETUP, CANCELLED_TICKET

    @Column(length = 255)
    private String notes;

    @Column(nullable = false)
    private LocalDateTime timestamp = LocalDateTime.now();

    public MeetupCheckInLog() {}

    public MeetupCheckInLog(MeetupTicket ticket, Meetup meetup, User operatorUser, String method, String status, String notes) {
        this.ticket = ticket;
        this.meetup = meetup;
        this.operatorUser = operatorUser;
        this.method = method;
        this.status = status;
        this.notes = notes;
        this.timestamp = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public MeetupTicket getTicket() { return ticket; }
    public void setTicket(MeetupTicket ticket) { this.ticket = ticket; }

    public Meetup getMeetup() { return meetup; }
    public void setMeetup(Meetup meetup) { this.meetup = meetup; }

    public User getOperatorUser() { return operatorUser; }
    public void setOperatorUser(User operatorUser) { this.operatorUser = operatorUser; }

    public String getMethod() { return method; }
    public void setMethod(String method) { this.method = method; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public LocalDateTime getTimestamp() { return timestamp; }
    public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
}
