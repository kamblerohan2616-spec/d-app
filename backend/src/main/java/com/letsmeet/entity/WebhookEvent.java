package com.letsmeet.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "webhook_events", indexes = {
        @Index(name = "idx_webhook_events_id", columnList = "event_id", unique = true),
        @Index(name = "idx_webhook_events_type", columnList = "event_type")
})
public class WebhookEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "event_id", nullable = false, unique = true, length = 150)
    private String eventId;

    @Column(name = "event_type", nullable = false, length = 100)
    private String eventType;

    @Column(nullable = false, length = 50)
    private String provider = "RAZORPAY";

    @Column(columnDefinition = "TEXT")
    private String payload;

    @Column(name = "processed_at", updatable = false)
    private LocalDateTime processedAt = LocalDateTime.now();

    public WebhookEvent() {}

    public WebhookEvent(String eventId, String eventType, String provider, String payload) {
        this.eventId = eventId;
        this.eventType = eventType;
        this.provider = provider != null ? provider : "RAZORPAY";
        this.payload = payload;
        this.processedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getEventId() { return eventId; }
    public void setEventId(String eventId) { this.eventId = eventId; }

    public String getEventType() { return eventType; }
    public void setEventType(String eventType) { this.eventType = eventType; }

    public String getProvider() { return provider; }
    public void setProvider(String provider) { this.provider = provider; }

    public String getPayload() { return payload; }
    public void setPayload(String payload) { this.payload = payload; }

    public LocalDateTime getProcessedAt() { return processedAt; }
    public void setProcessedAt(LocalDateTime processedAt) { this.processedAt = processedAt; }
}
