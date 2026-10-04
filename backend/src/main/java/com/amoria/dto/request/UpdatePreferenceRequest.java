package com.amoria.dto.request;

import java.util.List;

public class UpdatePreferenceRequest {
    private Integer minAge;
    private Integer maxAge;
    private Integer maxDistanceKm;
    private String preferredGender;
    private String relationshipIntention;
    private String preferredValues;
    private String preferredFamilyPlans;
    private String dealbreakers;
    private List<String> preferredIntentions;
    private Boolean verifiedOnly;

    public UpdatePreferenceRequest() {}

    public Integer getMinAge() { return minAge; }
    public void setMinAge(Integer minAge) { this.minAge = minAge; }
    public Integer getPreferredMinAge() { return minAge; }
    public void setPreferredMinAge(Integer minAge) { this.minAge = minAge; }

    public Integer getMaxAge() { return maxAge; }
    public void setMaxAge(Integer maxAge) { this.maxAge = maxAge; }
    public Integer getPreferredMaxAge() { return maxAge; }
    public void setPreferredMaxAge(Integer maxAge) { this.maxAge = maxAge; }

    public Integer getMaxDistanceKm() { return maxDistanceKm; }
    public void setMaxDistanceKm(Integer maxDistanceKm) { this.maxDistanceKm = maxDistanceKm; }

    public String getPreferredGender() { return preferredGender; }
    public void setPreferredGender(String preferredGender) { this.preferredGender = preferredGender; }

    public String getRelationshipIntention() { return relationshipIntention; }
    public void setRelationshipIntention(String relationshipIntention) { this.relationshipIntention = relationshipIntention; }

    public String getPreferredValues() { return preferredValues; }
    public void setPreferredValues(String preferredValues) { this.preferredValues = preferredValues; }

    public String getPreferredFamilyPlans() { return preferredFamilyPlans; }
    public void setPreferredFamilyPlans(String preferredFamilyPlans) { this.preferredFamilyPlans = preferredFamilyPlans; }

    public String getDealbreakers() { return dealbreakers; }
    public void setDealbreakers(String dealbreakers) { this.dealbreakers = dealbreakers; }

    public List<String> getPreferredIntentions() { return preferredIntentions; }
    public void setPreferredIntentions(List<String> preferredIntentions) { this.preferredIntentions = preferredIntentions; }

    public Boolean getVerifiedOnly() { return verifiedOnly; }
    public void setVerifiedOnly(Boolean verifiedOnly) { this.verifiedOnly = verifiedOnly; }
}
