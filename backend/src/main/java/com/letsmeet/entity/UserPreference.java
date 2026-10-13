package com.letsmeet.entity;

import com.letsmeet.entity.enums.Gender;
import com.letsmeet.entity.enums.MessagePermission;
import com.letsmeet.entity.enums.ProfileVisibility;
import com.letsmeet.entity.enums.RelationshipIntention;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_preferences")
public class UserPreference {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "min_age")
    private Integer minAge = 21;

    @Column(name = "max_age")
    private Integer maxAge = 50;

    @Column(name = "max_distance_km")
    private Integer maxDistanceKm = 50;

    @Enumerated(EnumType.STRING)
    @Column(name = "preferred_gender", length = 30)
    private Gender preferredGender;

    @Enumerated(EnumType.STRING)
    @Column(name = "relationship_intention", length = 50)
    private RelationshipIntention relationshipIntention;

    @Column(name = "preferred_intentions", columnDefinition = "TEXT")
    private String preferredIntentions;

    @Column(name = "preferred_values", columnDefinition = "TEXT")
    private String preferredValues;

    @Column(name = "preferred_family_plans", length = 100)
    private String preferredFamilyPlans;

    @Column(name = "dealbreakers", columnDefinition = "TEXT")
    private String dealbreakers;

    @Column(name = "verified_only")
    private Boolean verifiedOnly = true;

    // Advanced Filter Preferences
    @Column(name = "preferred_marital_status", length = 255)
    private String preferredMaritalStatus;

    @Column(name = "preferred_children_status", length = 255)
    private String preferredChildrenStatus;

    @Column(name = "preferred_wants_children", length = 100)
    private String preferredWantsChildren;

    @Column(name = "preferred_remarriage_timeline", length = 255)
    private String preferredRemarriageTimeline;

    @Column(name = "preferred_religion", length = 255)
    private String preferredReligion;

    @Column(name = "preferred_community", length = 255)
    private String preferredCommunity;

    @Column(name = "preferred_mother_tongue", length = 255)
    private String preferredMotherTongue;

    // Privacy & Visibility Center Settings
    @Enumerated(EnumType.STRING)
    @Column(name = "profile_visibility", length = 50)
    private ProfileVisibility profileVisibility = ProfileVisibility.EVERYONE;

    @Column(name = "hide_online_status")
    private Boolean hideOnlineStatus = false;

    @Column(name = "hide_last_active")
    private Boolean hideLastActive = false;

    @Column(name = "hide_distance")
    private Boolean hideDistance = false;

    @Column(name = "hide_age")
    private Boolean hideAge = false;

    @Column(name = "hide_profession")
    private Boolean hideProfession = false;

    @Enumerated(EnumType.STRING)
    @Column(name = "message_permission", length = 50)
    private MessagePermission messagePermission = MessagePermission.EVERYONE;

    @Column(name = "read_receipts_enabled")
    private Boolean readReceiptsEnabled = true;

    @Column(name = "typing_indicators_enabled")
    private Boolean typingIndicatorsEnabled = true;

    @Column(name = "visitor_tracking_enabled")
    private Boolean visitorTrackingEnabled = true;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public UserPreference() {}

    public UserPreference(User user) {
        this.user = user;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public Integer getMinAge() { return minAge; }
    public void setMinAge(Integer minAge) { this.minAge = minAge; }
    public Integer getPreferredMinAge() { return minAge != null ? minAge : 18; }
    public void setPreferredMinAge(Integer minAge) { this.minAge = minAge; }

    public Integer getMaxAge() { return maxAge; }
    public void setMaxAge(Integer maxAge) { this.maxAge = maxAge; }
    public Integer getPreferredMaxAge() { return maxAge != null ? maxAge : 99; }
    public void setPreferredMaxAge(Integer maxAge) { this.maxAge = maxAge; }

    public Integer getMaxDistanceKm() { return maxDistanceKm; }
    public void setMaxDistanceKm(Integer maxDistanceKm) { this.maxDistanceKm = maxDistanceKm; }

    public Gender getPreferredGender() { return preferredGender; }
    public void setPreferredGender(Gender preferredGender) { this.preferredGender = preferredGender; }

    public RelationshipIntention getRelationshipIntention() { return relationshipIntention; }
    public void setRelationshipIntention(RelationshipIntention relationshipIntention) { this.relationshipIntention = relationshipIntention; }

    public String getPreferredIntentions() { return preferredIntentions; }
    public void setPreferredIntentions(String preferredIntentions) { this.preferredIntentions = preferredIntentions; }

    public String getPreferredValues() { return preferredValues; }
    public void setPreferredValues(String preferredValues) { this.preferredValues = preferredValues; }

    public String getPreferredFamilyPlans() { return preferredFamilyPlans; }
    public void setPreferredFamilyPlans(String preferredFamilyPlans) { this.preferredFamilyPlans = preferredFamilyPlans; }

    public String getDealbreakers() { return dealbreakers; }
    public void setDealbreakers(String dealbreakers) { this.dealbreakers = dealbreakers; }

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

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
