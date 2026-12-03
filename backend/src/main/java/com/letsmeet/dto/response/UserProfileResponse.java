package com.letsmeet.dto.response;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class UserProfileResponse {
    private Long id;
    private Long userId;
    private String email;
    private String fullName;
    private String firstName;
    private String lastName;
    private LocalDate dateOfBirth;
    private int age;
    private String gender;
    private String city;
    private String state;
    private String country;
    private String occupation;
    private String profession;
    private String company;
    private String education;
    private String educationLevel;
    private String university;
    private Integer heightCm;
    private String relationshipIntention;
    private String bio;
    private String aboutMe;
    private String bioHeadline;
    private String coreValues;
    private String familyPlans;
    private String lifestyle;
    private String interests;
    private Integer profileCompletionPercentage;
    private Integer profileCompletionScore;
    private boolean verified;
    private boolean identityVerified;
    private boolean phoneVerified;
    private boolean emailVerified;
    private boolean isIncognito;
    private boolean photoShieldEnabled;
    private String status;
    private String primaryPhotoUrl;
    private List<String> additionalPhotos;
    private List<PhotoResponse> photos;
    private PreferenceResponse preferences;
    private List<String> roles;
    @com.fasterxml.jackson.annotation.JsonProperty("isPremium")
    private boolean isPremium;
    private String membershipPlan;
    private LocalDateTime createdAt;

    // Second-Chance / Remarriage Profile Fields
    private String maritalStatus;
    private String childrenStatus;
    private Integer childrenCount;
    private String childrenLivingArrangement;
    private String custodyArrangement;
    private String coparentingStatus;
    private String futureChildrenPreference;
    private String remarriageTimeline;
    private String blendedFamilyReadiness;
    private String familyAcceptance;
    private String previousRelationshipBoundaries;
    private String nonNegotiables;
    private String religion;
    private String community;
    private String motherTongue;
    private String familyChildrenPrivacy;
    private String remarriagePrivacy;

    public static class PhotoResponse {
        private Long id;
        private String photoUrl;
        private boolean isPrimary;
        private boolean isPrivate;
        private int displayOrder;
        private boolean approved;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getPhotoUrl() { return photoUrl; }
        public void setPhotoUrl(String photoUrl) { this.photoUrl = photoUrl; }
        public boolean isPrimary() { return isPrimary; }
        public void setPrimary(boolean primary) { isPrimary = primary; }
        public boolean isPrivate() { return isPrivate; }
        public void setPrivate(boolean aPrivate) { isPrivate = aPrivate; }
        public int getDisplayOrder() { return displayOrder; }
        public void setDisplayOrder(int displayOrder) { this.displayOrder = displayOrder; }
        public boolean isApproved() { return approved; }
        public void setApproved(boolean approved) { this.approved = approved; }
    }

    public static class PreferenceResponse {
        private Integer minAge;
        private Integer maxAge;
        private Integer preferredMinAge;
        private Integer preferredMaxAge;
        private String preferredGender;
        private Integer maxDistanceKm;
        private String relationshipIntention;
        private String preferredValues;
        private String preferredFamilyPlans;
        private String dealbreakers;
        private String preferredMaritalStatus;
        private String preferredChildrenStatus;
        private String preferredWantsChildren;
        private String preferredRemarriageTimeline;
        private String preferredReligion;
        private String preferredCommunity;
        private String preferredMotherTongue;
        private String profileVisibility;
        private Boolean hideOnlineStatus;
        private Boolean hideLastActive;
        private Boolean hideDistance;
        private Boolean hideAge;
        private Boolean hideProfession;
        private String messagePermission;
        private Boolean readReceiptsEnabled;
        private Boolean typingIndicatorsEnabled;
        private Boolean visitorTrackingEnabled;

        public Integer getMinAge() { return minAge; }
        public void setMinAge(Integer minAge) { this.minAge = minAge; }
        public Integer getMaxAge() { return maxAge; }
        public void setMaxAge(Integer maxAge) { this.maxAge = maxAge; }
        public Integer getPreferredMinAge() { return preferredMinAge; }
        public void setPreferredMinAge(Integer preferredMinAge) { this.preferredMinAge = preferredMinAge; }
        public Integer getPreferredMaxAge() { return preferredMaxAge; }
        public void setPreferredMaxAge(Integer preferredMaxAge) { this.preferredMaxAge = preferredMaxAge; }
        public String getPreferredGender() { return preferredGender; }
        public void setPreferredGender(String preferredGender) { this.preferredGender = preferredGender; }
        public Integer getMaxDistanceKm() { return maxDistanceKm; }
        public void setMaxDistanceKm(Integer maxDistanceKm) { this.maxDistanceKm = maxDistanceKm; }
        public String getRelationshipIntention() { return relationshipIntention; }
        public void setRelationshipIntention(String relationshipIntention) { this.relationshipIntention = relationshipIntention; }
        public String getPreferredValues() { return preferredValues; }
        public void setPreferredValues(String preferredValues) { this.preferredValues = preferredValues; }
        public String getPreferredFamilyPlans() { return preferredFamilyPlans; }
        public void setPreferredFamilyPlans(String preferredFamilyPlans) { this.preferredFamilyPlans = preferredFamilyPlans; }
        public String getDealbreakers() { return dealbreakers; }
        public void setDealbreakers(String dealbreakers) { this.dealbreakers = dealbreakers; }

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
        public String getProfileVisibility() { return profileVisibility; }
        public void setProfileVisibility(String s) { this.profileVisibility = s; }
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
        public String getMessagePermission() { return messagePermission; }
        public void setMessagePermission(String s) { this.messagePermission = s; }
        public Boolean getReadReceiptsEnabled() { return readReceiptsEnabled; }
        public void setReadReceiptsEnabled(Boolean b) { this.readReceiptsEnabled = b; }
        public Boolean getTypingIndicatorsEnabled() { return typingIndicatorsEnabled; }
        public void setTypingIndicatorsEnabled(Boolean b) { this.typingIndicatorsEnabled = b; }
        public Boolean getVisitorTrackingEnabled() { return visitorTrackingEnabled; }
        public void setVisitorTrackingEnabled(Boolean b) { this.visitorTrackingEnabled = b; }
    }

    public UserProfileResponse() {}

    public Long getId() { return id != null ? id : userId; }
    public void setId(Long id) { this.id = id; this.userId = id; }
    public Long getUserId() { return userId != null ? userId : id; }
    public void setUserId(Long userId) { this.userId = userId; this.id = userId; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getFullName() {
        if (fullName != null) return fullName;
        return ((firstName != null ? firstName : "") + " " + (lastName != null ? lastName : "")).trim();
    }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public int getAge() { return age; }
    public void setAge(int age) { this.age = age; }
    public LocalDate getDateOfBirth() { return dateOfBirth; }
    public void setDateOfBirth(LocalDate dateOfBirth) { this.dateOfBirth = dateOfBirth; }
    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getState() { return state; }
    public void setState(String state) { this.state = state; }
    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }
    public String getOccupation() { return occupation != null ? occupation : profession; }
    public void setOccupation(String occupation) { this.occupation = occupation; this.profession = occupation; }
    public String getProfession() { return profession != null ? profession : occupation; }
    public void setProfession(String profession) { this.profession = profession; this.occupation = profession; }
    public String getCompany() { return company; }
    public void setCompany(String company) { this.company = company; }
    public String getEducation() { return education != null ? education : educationLevel; }
    public void setEducation(String education) { this.education = education; this.educationLevel = education; }
    public String getEducationLevel() { return educationLevel != null ? educationLevel : education; }
    public void setEducationLevel(String educationLevel) { this.educationLevel = educationLevel; this.education = educationLevel; }
    public String getUniversity() { return university; }
    public void setUniversity(String university) { this.university = university; }
    public Integer getHeightCm() { return heightCm; }
    public void setHeightCm(Integer heightCm) { this.heightCm = heightCm; }
    public String getRelationshipIntention() { return relationshipIntention; }
    public void setRelationshipIntention(String relationshipIntention) { this.relationshipIntention = relationshipIntention; }
    public String getBio() { return bio != null ? bio : aboutMe; }
    public void setBio(String bio) { this.bio = bio; this.aboutMe = bio; }
    public String getAboutMe() { return aboutMe != null ? aboutMe : bio; }
    public void setAboutMe(String aboutMe) { this.aboutMe = aboutMe; this.bio = aboutMe; }
    public String getBioHeadline() { return bioHeadline; }
    public void setBioHeadline(String bioHeadline) { this.bioHeadline = bioHeadline; }
    public String getCoreValues() { return coreValues; }
    public void setCoreValues(String coreValues) { this.coreValues = coreValues; }
    public String getFamilyPlans() { return familyPlans; }
    public void setFamilyPlans(String familyPlans) { this.familyPlans = familyPlans; }
    public String getLifestyle() { return lifestyle; }
    public void setLifestyle(String lifestyle) { this.lifestyle = lifestyle; }
    public String getInterests() { return interests; }
    public void setInterests(String interests) { this.interests = interests; }
    public Integer getProfileCompletionPercentage() {
        return profileCompletionPercentage != null ? profileCompletionPercentage : profileCompletionScore;
    }
    public void setProfileCompletionPercentage(Integer pct) {
        this.profileCompletionPercentage = pct;
        this.profileCompletionScore = pct;
    }
    public Integer getProfileCompletionScore() {
        return profileCompletionScore != null ? profileCompletionScore : profileCompletionPercentage;
    }
    public void setProfileCompletionScore(Integer score) {
        this.profileCompletionScore = score;
        this.profileCompletionPercentage = score;
    }
    public boolean isVerified() { return verified || identityVerified; }
    public void setVerified(boolean verified) { this.verified = verified; this.identityVerified = verified; }
    public boolean isIdentityVerified() { return identityVerified || verified; }
    public void setIdentityVerified(boolean identityVerified) { this.identityVerified = identityVerified; this.verified = identityVerified; }
    public boolean isPhoneVerified() { return phoneVerified; }
    public void setPhoneVerified(boolean phoneVerified) { this.phoneVerified = phoneVerified; }
    public boolean isEmailVerified() { return emailVerified; }
    public void setEmailVerified(boolean emailVerified) { this.emailVerified = emailVerified; }
    public boolean isIncognito() { return isIncognito; }
    public void setIsIncognito(boolean isIncognito) { this.isIncognito = isIncognito; }
    public void setIncognito(boolean incognito) { isIncognito = incognito; }
    public boolean isPhotoShieldEnabled() { return photoShieldEnabled; }
    public void setPhotoShieldEnabled(boolean photoShieldEnabled) { this.photoShieldEnabled = photoShieldEnabled; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getPrimaryPhotoUrl() { return primaryPhotoUrl; }
    public void setPrimaryPhotoUrl(String primaryPhotoUrl) { this.primaryPhotoUrl = primaryPhotoUrl; }
    public List<String> getAdditionalPhotos() { return additionalPhotos; }
    public void setAdditionalPhotos(List<String> additionalPhotos) { this.additionalPhotos = additionalPhotos; }
    public List<PhotoResponse> getPhotos() { return photos; }
    public void setPhotos(List<PhotoResponse> photos) { this.photos = photos; }
    public PreferenceResponse getPreferences() { return preferences; }
    public void setPreferences(PreferenceResponse preferences) { this.preferences = preferences; }
    public List<String> getRoles() { return roles; }
    public void setRoles(List<String> roles) { this.roles = roles; }
    public String getRole() {
        if (roles != null && !roles.isEmpty()) {
            if (roles.contains("ROLE_SUPER_ADMIN")) return "ROLE_SUPER_ADMIN";
            if (roles.contains("ROLE_ADMIN")) return "ROLE_ADMIN";
            return roles.get(0);
        }
        return "ROLE_USER";
    }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    @com.fasterxml.jackson.annotation.JsonProperty("isPremium")
    public boolean isPremium() { return isPremium; }
    @com.fasterxml.jackson.annotation.JsonProperty("isPremium")
    public void setPremium(boolean premium) { isPremium = premium; }
    public String getMembershipPlan() { return membershipPlan; }
    public void setMembershipPlan(String membershipPlan) { this.membershipPlan = membershipPlan; }

    // Second-Chance / Remarriage Getters & Setters
    public String getMaritalStatus() { return maritalStatus; }
    public void setMaritalStatus(String s) { this.maritalStatus = s; }
    public String getChildrenStatus() { return childrenStatus; }
    public void setChildrenStatus(String s) { this.childrenStatus = s; }
    public Integer getChildrenCount() { return childrenCount; }
    public void setChildrenCount(Integer c) { this.childrenCount = c; }
    public String getChildrenLivingArrangement() { return childrenLivingArrangement; }
    public void setChildrenLivingArrangement(String s) { this.childrenLivingArrangement = s; }
    public String getCustodyArrangement() { return custodyArrangement; }
    public void setCustodyArrangement(String s) { this.custodyArrangement = s; }
    public String getCoparentingStatus() { return coparentingStatus; }
    public void setCoparentingStatus(String s) { this.coparentingStatus = s; }
    public String getFutureChildrenPreference() { return futureChildrenPreference; }
    public void setFutureChildrenPreference(String s) { this.futureChildrenPreference = s; }
    public String getRemarriageTimeline() { return remarriageTimeline; }
    public void setRemarriageTimeline(String s) { this.remarriageTimeline = s; }
    public String getBlendedFamilyReadiness() { return blendedFamilyReadiness; }
    public void setBlendedFamilyReadiness(String s) { this.blendedFamilyReadiness = s; }
    public String getFamilyAcceptance() { return familyAcceptance; }
    public void setFamilyAcceptance(String s) { this.familyAcceptance = s; }
    public String getPreviousRelationshipBoundaries() { return previousRelationshipBoundaries; }
    public void setPreviousRelationshipBoundaries(String s) { this.previousRelationshipBoundaries = s; }
    public String getNonNegotiables() { return nonNegotiables; }
    public void setNonNegotiables(String s) { this.nonNegotiables = s; }
    public String getReligion() { return religion; }
    public void setReligion(String s) { this.religion = s; }
    public String getCommunity() { return community; }
    public void setCommunity(String s) { this.community = s; }
    public String getMotherTongue() { return motherTongue; }
    public void setMotherTongue(String s) { this.motherTongue = s; }
    public String getFamilyChildrenPrivacy() { return familyChildrenPrivacy; }
    public void setFamilyChildrenPrivacy(String s) { this.familyChildrenPrivacy = s; }
    public String getRemarriagePrivacy() { return remarriagePrivacy; }
    public void setRemarriagePrivacy(String s) { this.remarriagePrivacy = s; }
}
