package com.letsmeet.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "connection_requests", uniqueConstraints = {
    @UniqueConstraint(name = "uk_conn_sender_receiver", columnNames = {"sender_id", "receiver_id"})
}, indexes = {
    @Index(name = "idx_conn_sender", columnList = "sender_id"),
    @Index(name = "idx_conn_receiver", columnList = "receiver_id")
})
public class ConnectionRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sender_id", nullable = false)
    private User sender;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "receiver_id", nullable = false)
    private User receiver;

    @Column(name = "is_free_request", nullable = false)
    private boolean freeRequest = true;

    @Column(name = "note", length = 1000)
    private String note;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public ConnectionRequest() {}

    public ConnectionRequest(User sender, User receiver, String note, boolean freeRequest) {
        this.sender = sender;
        this.receiver = receiver;
        this.note = note;
        this.freeRequest = freeRequest;
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getSender() {
        return sender;
    }

    public void setSender(User sender) {
        this.sender = sender;
    }

    public User getReceiver() {
        return receiver;
    }

    public void setReceiver(User receiver) {
        this.receiver = receiver;
    }

    public boolean isFreeRequest() {
        return freeRequest;
    }

    public void setFreeRequest(boolean freeRequest) {
        this.freeRequest = freeRequest;
    }

    public String getNote() {
        return note;
    }

    public void setNote(String note) {
        this.note = note;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
