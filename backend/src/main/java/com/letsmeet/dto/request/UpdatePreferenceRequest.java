package com.letsmeet.dto.request;

import com.letsmeet.entity.enums.MessagePermission;
import com.letsmeet.entity.enums.ProfileVisibility;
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

    // Advanced Filter Preferences
    private String preferredMaritalStatus;
    private String preferredChildrenStatus;
    private String preferredWantsChildren;
    private String preferredRemarriageTimeline;
    private String preferredReligion;
    private String preferredCommunity;
    private String preferredMotherTongue;

    // Privacy & Visibility Center Settings
    private ProfileVisibility profileVisibility;
    private Boolean hideOnlineStatus;
    private Boolean hideLastActive;
    private Boolean hideDistance;
    private Boolean hideAge;
    private Boolean hideProfession;
    private MessagePermission messagePermission;
    private Boolean readReceiptsEnabled;
    private Boolean typingIndicatorsEnabled;
    private Boolean visitorTrackingEnabled;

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

    public String getPreferredMaritalStatus() { return preferredMaritalStatus; }
    public void setPreferredMaritalStatus(String s) { this.preferredMaritalStatus = s; }

    public String getPreferredChildrenStatus() { return preferredChildrenStatus; }
    public void setPreferredChildrenStatus(String s) { this.preferredChildrenStatus = s; }

    public String getPreferredWantsChildren() { return preferredWantsChildren; }
    public void setPreferredWantsChildren(String s) { this.preferredWantsChildren = s; }

    public String getPreferredRemarriageTimeline() { return preferredRemarriageTimeline; }
    public void setPreferredRemarriageTimeline(String s) { this.preferredRemarriageTimeline = s; }

    public String getPreferredReligion() { return preferredReligion; }
    public void setPreferredReligion(String s) { this.preferredReligion = s; }

    public String getPreferredCommunity() { return preferredCommunity; }
    public void setPreferredCommunity(String s) { this.preferredCommunity = s; }

    public String getPreferredMotherTongue() { return preferredMotherTongue; }
    public void setPreferredMotherTongue(String s) { this.preferredMotherTongue = s; }

    public ProfileVisibility getProfileVisibility() { return profileVisibility; }
    public void setProfileVisibility(ProfileVisibility v) { this.profileVisibility = v; }

    public Boolean getHideOnlineStatus() { return hideOnlineStatus; }
    public void setHideOnlineStatus(Boolean b) { this.hideOnlineStatus = b; }

    public Boolean getHideLastActive() { return hideLastActive; }
    public void setHideLastActive(Boolean b) { this.hideLastActive = b; }

    public Boolean getHideDistance() { return hideDistance; }
    public void setHideDistance(Boolean b) { this.hideDistance = b; }

    public Boolean getHideAge() { return hideAge; }
    public void setHideAge(Boolean b) { this.hideAge = b; }

    public Boolean getHideProfession() { return hideProfession; }
    public void setHideProfession(Boolean b) { this.hideProfession = b; }

    public MessagePermission getMessagePermission() { return messagePermission; }
    public void setMessagePermission(MessagePermission p) { this.messagePermission = p; }

    public Boolean getReadReceiptsEnabled() { return readReceiptsEnabled; }
    public void setReadReceiptsEnabled(Boolean b) { this.readReceiptsEnabled = b; }

    public Boolean getTypingIndicatorsEnabled() { return typingIndicatorsEnabled; }
    public void setTypingIndicatorsEnabled(Boolean b) { this.typingIndicatorsEnabled = b; }

    public Boolean getVisitorTrackingEnabled() { return visitorTrackingEnabled; }
    public void setVisitorTrackingEnabled(Boolean b) { this.visitorTrackingEnabled = b; }
}
