package com.letsmeet.dto.response;

import java.time.LocalDate;
import java.util.List;

public class DailyIntroductionResponse {

    private Long candidateUserId;
    private UserProfileResponse profile;
    private Integer compatibilityScore;
    private String compatibilityLabel;
    private List<String> whyConnect;
    private Integer distanceKm;
    private LocalDate recommendationDate;
    private Integer relationshipIntentions;
    private Integer coreValuesFamily;
    private Integer lifestylePillar;
    private Integer interestsScore;
    private Integer proximityScore;

    public Integer getRelationshipIntentions() { return relationshipIntentions; }
    public void setRelationshipIntentions(Integer score) { this.relationshipIntentions = score; }

    public Integer getCoreValuesFamily() { return coreValuesFamily; }
    public void setCoreValuesFamily(Integer score) { this.coreValuesFamily = score; }

    public Integer getLifestylePillar() { return lifestylePillar; }
    public void setLifestylePillar(Integer score) { this.lifestylePillar = score; }

    public Integer getInterestsScore() { return interestsScore; }
    public void setInterestsScore(Integer score) { this.interestsScore = score; }

    public Integer getProximityScore() { return proximityScore; }
    public void setProximityScore(Integer score) { this.proximityScore = score; }

    public DailyIntroductionResponse() {}

    public DailyIntroductionResponse(Long candidateUserId, UserProfileResponse profile,
                                   Integer compatibilityScore, String compatibilityLabel,
                                   List<String> whyConnect, Integer distanceKm,
                                   LocalDate recommendationDate) {
        this.candidateUserId = candidateUserId;
        this.profile = profile;
        this.compatibilityScore = compatibilityScore;
        this.compatibilityLabel = compatibilityLabel;
        this.whyConnect = whyConnect;
        this.distanceKm = distanceKm;
        this.recommendationDate = recommendationDate;
    }

    public Long getCandidateUserId() {
        return candidateUserId;
    }

    public void setCandidateUserId(Long candidateUserId) {
        this.candidateUserId = candidateUserId;
    }

    public UserProfileResponse getProfile() {
        return profile;
    }

    public void setProfile(UserProfileResponse profile) {
        this.profile = profile;
    }

    public Integer getCompatibilityScore() {
        return compatibilityScore;
    }

    public void setCompatibilityScore(Integer compatibilityScore) {
        this.compatibilityScore = compatibilityScore;
    }

    public String getCompatibilityLabel() {
        return compatibilityLabel;
    }

    public void setCompatibilityLabel(String compatibilityLabel) {
        this.compatibilityLabel = compatibilityLabel;
    }

    public List<String> getWhyConnect() {
        return whyConnect;
    }

    public void setWhyConnect(List<String> whyConnect) {
        this.whyConnect = whyConnect;
    }

    public Integer getDistanceKm() {
        return distanceKm;
    }

    public void setDistanceKm(Integer distanceKm) {
        this.distanceKm = distanceKm;
    }

    public LocalDate getRecommendationDate() {
        return recommendationDate;
    }

    public void setRecommendationDate(LocalDate recommendationDate) {
        this.recommendationDate = recommendationDate;
    }
}