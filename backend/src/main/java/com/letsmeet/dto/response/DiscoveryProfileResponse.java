package com.letsmeet.dto.response;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public class DiscoveryProfileResponse {
    private Long id;
    private String name;
    private int age;
    private String gender;
    private String location;
    private String city;
    private String state;
    private String country;
    private String profession;
    private String occupation;
    private String education;
    private String height;
    private List<String> languages = new ArrayList<>();
    private String relationshipIntention;
    private Integer compatibilityScore;
    private String compatibilityTier;
    private List<String> whyConnect = new ArrayList<>();
    private String intro;
    private String bio;
    private String coreValues;
    private String familyPlans;
    private String lifestyle;
    private List<String> interests = new ArrayList<>();
    private String photoUrl;
    private String primaryPhotoUrl;
    private List<String> additionalPhotos = new ArrayList<>();
    private List<String> photos = new ArrayList<>();
    private boolean verified;
    private boolean emailVerified;
    private boolean photoShieldActive;
    private Integer distanceKm;
    private double discoveryRankingScore;
    private Integer relationshipIntentions;
    private Integer coreValuesFamily;
    private Integer lifestylePillar;
    private Integer interestsScore;
    private Integer proximityScore;

    // Second-Chance / Remarriage Profile Fields
    private String maritalStatus;
    private String childrenStatus;
    private Integer childrenCount;
    private String futureChildrenPreference;
    private String remarriageTimeline;
    private String religion;
    private String community;
    private String motherTongue;
    // Interaction status fields
    private boolean liked;
    private boolean matched;
    private String previousAction;

    public DiscoveryProfileResponse() {}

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

    public Integer getDistanceKm() { return distanceKm; }
    public void setDistanceKm(Integer distanceKm) { this.distanceKm = distanceKm; }

    public double getDiscoveryRankingScore() { return discoveryRankingScore; }
    public void setDiscoveryRankingScore(double discoveryRankingScore) { this.discoveryRankingScore = discoveryRankingScore; }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getFullName() { return name; }
    public void setFullName(String fullName) { this.name = fullName; }

    public int getAge() { return age; }
    public void setAge(int age) { this.age = age; }

    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }

    public String getLocation() { return location != null ? location : city; }
    public void setLocation(String location) { this.location = location; }

    public String getCity() { return city != null ? city : location; }
    public void setCity(String city) { this.city = city; this.location = city; }

    public String getState() { return state; }
    public void setState(String state) { this.state = state; }

    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }

    public String getProfession() { return profession != null ? profession : occupation; }
    public void setProfession(String profession) { this.profession = profession; this.occupation = profession; }

    public String getOccupation() { return occupation != null ? occupation : profession; }
    public void setOccupation(String occupation) { this.occupation = occupation; this.profession = occupation; }

    public String getEducation() { return education; }
    public void setEducation(String education) { this.education = education; }

    public String getHeight() { return height; }
    public void setHeight(String height) { this.height = height; }

    public List<String> getLanguages() { return languages; }
    public void setLanguages(List<String> languages) { this.languages = languages; }

    public String getRelationshipIntention() { return relationshipIntention; }
    public void setRelationshipIntention(String relationshipIntention) { this.relationshipIntention = relationshipIntention; }

    public Integer getCompatibilityScore() { return compatibilityScore; }
    public void setCompatibilityScore(Integer compatibilityScore) {
        this.compatibilityScore = compatibilityScore;
        if (compatibilityScore != null) {
            this.compatibilityTier = compatibilityScore >= 85 ? "Exceptional Match" :
                                     compatibilityScore >= 70 ? "Strong Affinity" : "Compatible Foundation";
        } else {
            this.compatibilityTier = "Compatibility Unavailable";
        }
    }

    public String getCompatibilityTier() { return compatibilityTier; }
    public void setCompatibilityTier(String compatibilityTier) { this.compatibilityTier = compatibilityTier; }

    public List<String> getWhyConnect() { return whyConnect; }
    public void setWhyConnect(List<String> whyConnect) { this.whyConnect = whyConnect; }

    public String getIntro() { return intro != null ? intro : bio; }
    public void setIntro(String intro) { this.intro = intro; this.bio = intro; }

    public String getBio() { return bio != null ? bio : intro; }
    public void setBio(String bio) { this.bio = bio; this.intro = bio; }

    public String getCoreValues() { return coreValues; }
    public void setCoreValues(String coreValues) { this.coreValues = coreValues; }

    public String getFamilyPlans() { return familyPlans; }
    public void setFamilyPlans(String familyPlans) { this.familyPlans = familyPlans; }

    public String getLifestyle() { return lifestyle; }
    public void setLifestyle(String lifestyle) { this.lifestyle = lifestyle; }

    public List<String> getInterests() { return interests; }
    public void setInterests(List<String> interests) { this.interests = interests; }
    public void setInterests(String csv) {
        if (csv != null && !csv.trim().isEmpty()) {
            this.interests = Arrays.asList(csv.split(",\\s*"));
        }
    }

    public String getPhotoUrl() { return photoUrl != null ? photoUrl : primaryPhotoUrl; }
    public void setPhotoUrl(String photoUrl) { this.photoUrl = photoUrl; this.primaryPhotoUrl = photoUrl; }

    public String getPrimaryPhotoUrl() { return primaryPhotoUrl != null ? primaryPhotoUrl : photoUrl; }
    public void setPrimaryPhotoUrl(String primaryPhotoUrl) { this.primaryPhotoUrl = primaryPhotoUrl; this.photoUrl = primaryPhotoUrl; }

    public List<String> getAdditionalPhotos() { return additionalPhotos; }
    public void setAdditionalPhotos(List<String> additionalPhotos) { this.additionalPhotos = additionalPhotos; }

    public List<String> getPhotos() { return photos != null && !photos.isEmpty() ? photos : additionalPhotos; }
    public void setPhotos(List<String> photos) { this.photos = photos; this.additionalPhotos = photos; }

    public boolean isVerified() { return verified; }
    public void setVerified(boolean verified) { this.verified = verified; }

    public boolean isEmailVerified() { return emailVerified; }
    public void setEmailVerified(boolean emailVerified) { this.emailVerified = emailVerified; }

    public boolean isPhotoShieldActive() { return photoShieldActive; }
    public void setPhotoShieldActive(boolean photoShieldActive) { this.photoShieldActive = photoShieldActive; }

    public String getMaritalStatus() { return maritalStatus; }
    public void setMaritalStatus(String s) { this.maritalStatus = s; }

    public String getChildrenStatus() { return childrenStatus; }
    public void setChildrenStatus(String s) { this.childrenStatus = s; }

    public Integer getChildrenCount() { return childrenCount; }
    public void setChildrenCount(Integer c) { this.childrenCount = c; }

    public String getFutureChildrenPreference() { return futureChildrenPreference; }
    public void setFutureChildrenPreference(String s) { this.futureChildrenPreference = s; }

    public String getRemarriageTimeline() { return remarriageTimeline; }
    public void setRemarriageTimeline(String s) { this.remarriageTimeline = s; }

    public String getReligion() { return religion; }
    public void setReligion(String s) { this.religion = s; }

    public String getCommunity() { return community; }
    public void setCommunity(String s) { this.community = s; }

    public String getMotherTongue() { return motherTongue; }
    public void setMotherTongue(String s) { this.motherTongue = s; }

    public boolean isLiked() { return liked; }
    public void setLiked(boolean liked) { this.liked = liked; }

    public boolean isMatched() { return matched; }
    public void setMatched(boolean matched) { this.matched = matched; }

    public String getPreviousAction() { return previousAction; }
    public void setPreviousAction(String previousAction) { this.previousAction = previousAction; }
}
