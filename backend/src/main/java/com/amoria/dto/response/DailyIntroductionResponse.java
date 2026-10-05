package com.amoria.dto.response;

import java.time.LocalDate;
import java.util.List;

public class DailyIntroductionResponse {

    private Long candidateUserId;
    private UserProfileResponse profile;
    private int compatibilityScore;
    private String compatibilityLabel;
    private List<String> whyConnect;
    private Integer distanceKm;
    private LocalDate recommendationDate;

    public DailyIntroductionResponse() {}

    public DailyIntroductionResponse(Long candidateUserId, UserProfileResponse profile,
                                   int compatibilityScore, String compatibilityLabel,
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

    public int getCompatibilityScore() {
        return compatibilityScore;
    }

    public void setCompatibilityScore(int compatibilityScore) {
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