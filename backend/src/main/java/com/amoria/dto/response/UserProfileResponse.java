package com.amoria.dto.response;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class UserProfileResponse {
    private Long id;
    private Long userId;
    private String email;
    private String fullName;
    private String firstName;
    private String lastName;
    private int age;
    private LocalDate dateOfBirth;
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
    private boolean isIncognito;
    private boolean photoShieldEnabled;
    private String status;
    private String primaryPhotoUrl;
    private List<String> additionalPhotos = new ArrayList<>();
    private List<PhotoResponse> photos = new ArrayList<>();
    private PreferenceResponse preferences;
    private List<String> roles = new ArrayList<>();
    private LocalDateTime createdAt;

    public static class PhotoResponse {
        private Long id;
        private String photoUrl;
        private boolean isPrimary;
        private boolean isPrivate;
        private int displayOrder;
        private boolean isApproved;

        public PhotoResponse() {}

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
        public boolean isApproved() { return isApproved; }
        public void setApproved(boolean approved) { isApproved = approved; }
    }

    public static class PreferenceResponse {
        private Integer preferredMinAge;
        private Integer preferredMaxAge;
        private String preferredGender;
        private Integer maxDistanceKm;
        private String relationshipIntention;
        private String preferredValues;
        private String preferredFamilyPlans;
        private String dealbreakers;

        public PreferenceResponse() {}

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

    public boolean isIncognito() { return isIncognito; }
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

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
