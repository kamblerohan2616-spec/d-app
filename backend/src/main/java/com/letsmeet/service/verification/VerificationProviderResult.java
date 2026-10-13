package com.letsmeet.service.verification;

public class VerificationProviderResult {
    private final boolean verified;
    private final Double confidenceScore;
    private final String providerReference;
    private final String notes;
    private final boolean requiresManualReview;

    public VerificationProviderResult(boolean verified, Double confidenceScore, String providerReference, String notes, boolean requiresManualReview) {
        this.verified = verified;
        this.confidenceScore = confidenceScore;
        this.providerReference = providerReference;
        this.notes = notes;
        this.requiresManualReview = requiresManualReview;
    }

    public static VerificationProviderResult manualReview(String notes) {
        return new VerificationProviderResult(false, null, "MANUAL_REV_" + java.util.UUID.randomUUID(), notes, true);
    }

    public boolean isVerified() {
        return verified;
    }

    public Double getConfidenceScore() {
        return confidenceScore;
    }

    public String getProviderReference() {
        return providerReference;
    }

    public String getNotes() {
        return notes;
    }

    public boolean isRequiresManualReview() {
        return requiresManualReview;
    }
}
