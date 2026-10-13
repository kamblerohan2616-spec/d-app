package com.letsmeet.entity;

import com.letsmeet.entity.enums.VerificationStatus;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_verifications")
public class UserVerification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "id_type", nullable = false, length = 50)
    private String idType; // PASSPORT, DRIVERS_LICENSE, NATIONAL_ID

    @Column(name = "id_hash", nullable = false, length = 255)
    private String idHash;

    @Column(name = "selfie_liveness_score")
    private Double selfieLivenessScore;

    @Column(name = "provider_name", length = 50)
    private String providerName = "MANUAL";

    @Column(name = "provider_reference", length = 150)
    private String providerReference;

    @Enumerated(EnumType.STRING)
    @Column(name = "review_status", length = 30)
    private VerificationStatus reviewStatus = VerificationStatus.PENDING;

    @Column(name = "reviewed_by")
    private Long reviewedBy;

    @Column(name = "reviewed_at")
    private LocalDateTime reviewedAt;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public UserVerification() {}

    public UserVerification(User user, String verificationType, String documentUrl) {
        this.user = user;
        this.idType = verificationType != null ? verificationType : "PASSPORT";
        this.idHash = documentUrl != null ? documentUrl : "DOC_REF_" + System.currentTimeMillis();
        this.reviewStatus = VerificationStatus.PENDING;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getIdType() { return idType; }
    public void setIdType(String idType) { this.idType = idType; }

    public String getIdHash() { return idHash; }
    public void setIdHash(String idHash) { this.idHash = idHash; }

    public Double getSelfieLivenessScore() { return selfieLivenessScore; }
    public void setSelfieLivenessScore(Double selfieLivenessScore) { this.selfieLivenessScore = selfieLivenessScore; }

    public String getProviderName() { return providerName; }
    public void setProviderName(String providerName) { this.providerName = providerName; }

    public String getProviderReference() { return providerReference; }
    public void setProviderReference(String providerReference) { this.providerReference = providerReference; }

    public VerificationStatus getStatus() { return reviewStatus; }
    public void setStatus(VerificationStatus status) { this.reviewStatus = status; }

    public String getVerificationType() { return idType; }
    public void setVerificationType(String type) { this.idType = type; }

    public String getDocumentUrl() { return idHash; }
    public void setDocumentUrl(String url) { this.idHash = url; }

    public String getRejectionReason() { return notes; }
    public void setRejectionReason(String reason) { this.notes = reason; }

    public VerificationStatus getReviewStatus() { return reviewStatus; }
    public void setReviewStatus(VerificationStatus reviewStatus) { this.reviewStatus = reviewStatus; }

    public Long getReviewedBy() { return reviewedBy; }
    public void setReviewedBy(Long reviewedBy) { this.reviewedBy = reviewedBy; }

    public LocalDateTime getReviewedAt() { return reviewedAt; }
    public void setReviewedAt(LocalDateTime reviewedAt) { this.reviewedAt = reviewedAt; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
