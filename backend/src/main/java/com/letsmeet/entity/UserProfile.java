package com.letsmeet.entity;

import com.letsmeet.entity.enums.*;
import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Entity
@Table(name = "user_profiles")
public class UserProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "first_name", nullable = false, length = 100)
    private String firstName = "Let's Meet";

    @Column(name = "last_name", nullable = false, length = 100)
    private String lastName = "Member";

    @Column(name = "date_of_birth")
    private LocalDate dateOfBirth;

    @Enumerated(EnumType.STRING)
    @Column(length = 30)
    private Gender gender;

    @Column(length = 100)
    private String city;

    @Column(length = 100)
    private String state;

    @Column(length = 100)
    private String country = "India";

    @Column(name = "latitude")
    private Double latitude;

    @Column(name = "longitude")
    private Double longitude;

    @Column(length = 150)
    private String profession;

    @Column(length = 150)
    private String company;

    @Column(name = "education_level", length = 100)
    private String educationLevel;

    @Column(length = 150)
    private String university;

    @Column(name = "height_cm")
    private Integer heightCm;

    @Enumerated(EnumType.STRING)
    @Column(name = "relationship_intention", nullable = false, length = 50)
    private RelationshipIntention relationshipIntention = RelationshipIntention.FRIENDSHIP_SOCIAL;

    @Column(name = "about_me", columnDefinition = "TEXT")
    private String aboutMe;

    @Column(name = "bio_headline", length = 255)
    private String bioHeadline;

    @Column(name = "lifestyle_smoking", length = 100)
    private String lifestyleSmoking = "NEVER";

    @Column(name = "lifestyle_drinking", length = 100)
    private String lifestyleDrinking = "SOCIALLY";

    @Column(name = "lifestyle_exercise", length = 100)
    private String lifestyleExercise = "FEW_TIMES_WEEK";

    @Column(name = "family_plans", length = 255)
    private String familyPlans;

    // Second-Chance / Remarriage Profile Fields
    @Enumerated(EnumType.STRING)
    @Column(name = "marital_status", length = 50)
    private MaritalStatus maritalStatus;

    @Enumerated(EnumType.STRING)
    @Column(name = "children_status", length = 50)
    private ChildrenStatus childrenStatus;

    @Column(name = "children_count")
    private Integer childrenCount;

    @Enumerated(EnumType.STRING)
    @Column(name = "children_living_arrangement", length = 50)
    private ChildrenLivingArrangement childrenLivingArrangement;

    @Column(name = "custody_arrangement", length = 255)
    private String custodyArrangement;

    @Column(name = "coparenting_status", length = 255)
    private String coparentingStatus;

    @Enumerated(EnumType.STRING)
    @Column(name = "future_children_preference", length = 50)
    private FutureChildrenPreference futureChildrenPreference;

    @Enumerated(EnumType.STRING)
    @Column(name = "remarriage_timeline", length = 50)
    private RemarriageTimeline remarriageTimeline;

    @Column(name = "blended_family_readiness", length = 255)
    private String blendedFamilyReadiness;

    @Column(name = "family_acceptance", length = 255)
    private String familyAcceptance;

    @Column(name = "previous_relationship_boundaries", columnDefinition = "TEXT")
    private String previousRelationshipBoundaries;

    @Column(name = "non_negotiables", columnDefinition = "TEXT")
    private String nonNegotiables;

    @Column(length = 100)
    private String religion;

    @Column(length = 100)
    private String community;

    @Column(name = "mother_tongue", length = 100)
    private String motherTongue;

    @Enumerated(EnumType.STRING)
    @Column(name = "family_children_privacy", length = 50)
    private SectionPrivacy familyChildrenPrivacy = SectionPrivacy.PUBLIC;

    @Enumerated(EnumType.STRING)
    @Column(name = "remarriage_privacy", length = 50)
    private SectionPrivacy remarriagePrivacy = SectionPrivacy.PUBLIC;

    @Column(name = "profile_completion_score")
    private Integer profileCompletionScore = 20;

    @Transient
    private List<UserPhoto> photos = new ArrayList<>();

    @Transient
    private Set<Interest> interests = new HashSet<>();

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public UserProfile() {}

    public UserProfile(User user) {
        this.user = user;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }

    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }

    public LocalDate getDateOfBirth() { return dateOfBirth; }
    public void setDateOfBirth(LocalDate dateOfBirth) { this.dateOfBirth = dateOfBirth; }

    public Gender getGender() { return gender; }
    public void setGender(Gender gender) { this.gender = gender; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getState() { return state; }
    public void setState(String state) { this.state = state; }

    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public String getProfession() { return profession; }
    public void setProfession(String profession) { this.profession = profession; }

    public String getCompany() { return company; }
    public void setCompany(String company) { this.company = company; }

    public String getEducationLevel() { return educationLevel; }
    public void setEducationLevel(String educationLevel) { this.educationLevel = educationLevel; }

    public String getUniversity() { return university; }
    public void setUniversity(String university) { this.university = university; }

    public Integer getHeightCm() { return heightCm; }
    public void setHeightCm(Integer heightCm) { this.heightCm = heightCm; }

    public RelationshipIntention getRelationshipIntention() { return relationshipIntention; }
    public void setRelationshipIntention(RelationshipIntention relationshipIntention) { this.relationshipIntention = relationshipIntention; }

    public String getAboutMe() { return aboutMe; }
    public void setAboutMe(String aboutMe) { this.aboutMe = aboutMe; }

    public String getBioHeadline() { return bioHeadline; }
    public void setBioHeadline(String bioHeadline) { this.bioHeadline = bioHeadline; }

    public String getLifestyleSmoking() { return lifestyleSmoking; }
    public void setLifestyleSmoking(String lifestyleSmoking) { this.lifestyleSmoking = lifestyleSmoking; }

    public String getLifestyleDrinking() { return lifestyleDrinking; }
    public void setLifestyleDrinking(String lifestyleDrinking) { this.lifestyleDrinking = lifestyleDrinking; }

    public String getLifestyleExercise() { return lifestyleExercise; }
    public void setLifestyleExercise(String lifestyleExercise) { this.lifestyleExercise = lifestyleExercise; }

    public String getFamilyPlans() { return familyPlans; }
    public void setFamilyPlans(String familyPlans) { this.familyPlans = familyPlans; }

    public MaritalStatus getMaritalStatus() { return maritalStatus; }
    public void setMaritalStatus(MaritalStatus maritalStatus) { this.maritalStatus = maritalStatus; }

    public ChildrenStatus getChildrenStatus() { return childrenStatus; }
    public void setChildrenStatus(ChildrenStatus childrenStatus) { this.childrenStatus = childrenStatus; }

    public Integer getChildrenCount() { return childrenCount; }
    public void setChildrenCount(Integer childrenCount) { this.childrenCount = childrenCount; }

    public ChildrenLivingArrangement getChildrenLivingArrangement() { return childrenLivingArrangement; }
    public void setChildrenLivingArrangement(ChildrenLivingArrangement arrangement) { this.childrenLivingArrangement = arrangement; }

    public String getCustodyArrangement() { return custodyArrangement; }
    public void setCustodyArrangement(String custodyArrangement) { this.custodyArrangement = custodyArrangement; }

    public String getCoparentingStatus() { return coparentingStatus; }
    public void setCoparentingStatus(String coparentingStatus) { this.coparentingStatus = coparentingStatus; }

    public FutureChildrenPreference getFutureChildrenPreference() { return futureChildrenPreference; }
    public void setFutureChildrenPreference(FutureChildrenPreference pref) { this.futureChildrenPreference = pref; }

    public RemarriageTimeline getRemarriageTimeline() { return remarriageTimeline; }
    public void setRemarriageTimeline(RemarriageTimeline timeline) { this.remarriageTimeline = timeline; }

    public String getBlendedFamilyReadiness() { return blendedFamilyReadiness; }
    public void setBlendedFamilyReadiness(String readiness) { this.blendedFamilyReadiness = readiness; }

    public String getFamilyAcceptance() { return familyAcceptance; }
    public void setFamilyAcceptance(String acceptance) { this.familyAcceptance = acceptance; }

    public String getPreviousRelationshipBoundaries() { return previousRelationshipBoundaries; }
    public void setPreviousRelationshipBoundaries(String b) { this.previousRelationshipBoundaries = b; }

    public String getNonNegotiables() { return nonNegotiables; }
    public void setNonNegotiables(String n) { this.nonNegotiables = n; }

    public String getReligion() { return religion; }
    public void setReligion(String religion) { this.religion = religion; }

    public String getCommunity() { return community; }
    public void setCommunity(String community) { this.community = community; }

    public String getMotherTongue() { return motherTongue; }
    public void setMotherTongue(String motherTongue) { this.motherTongue = motherTongue; }

    public SectionPrivacy getFamilyChildrenPrivacy() { return familyChildrenPrivacy; }
    public void setFamilyChildrenPrivacy(SectionPrivacy privacy) { this.familyChildrenPrivacy = privacy; }

    public SectionPrivacy getRemarriagePrivacy() { return remarriagePrivacy; }
    public void setRemarriagePrivacy(SectionPrivacy privacy) { this.remarriagePrivacy = privacy; }

    public Integer getProfileCompletionScore() { return profileCompletionScore; }
    public void setProfileCompletionScore(Integer profileCompletionScore) { this.profileCompletionScore = profileCompletionScore; }

    public List<UserPhoto> getPhotos() { return photos; }
    public void setPhotos(List<UserPhoto> photos) { this.photos = photos; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    @Transient
    private String coreValues;

    @Transient
    private String lifestyle;

    @Transient
    private String primaryPhotoUrl;

    public String getBio() { return aboutMe; }
    public void setBio(String bio) { this.aboutMe = bio; }

    public String getOccupation() { return profession; }
    public void setOccupation(String occupation) { this.profession = occupation; }

    public String getEducation() { return educationLevel; }
    public void setEducation(String education) { this.educationLevel = education; }

    public Integer getProfileCompletionPercentage() { return profileCompletionScore != null ? profileCompletionScore : 20; }
    public void setProfileCompletionPercentage(Integer score) { this.profileCompletionScore = score; }

    public String getCoreValues() { return coreValues; }
    public void setCoreValues(String coreValues) { this.coreValues = coreValues; }

    public String getLifestyle() { return lifestyle; }
    public void setLifestyle(String lifestyle) { this.lifestyle = lifestyle; }

    public String getPrimaryPhotoUrl() {
        if (primaryPhotoUrl != null) return primaryPhotoUrl;
        if (photos != null && !photos.isEmpty()) {
            for (UserPhoto p : photos) {
                if (Boolean.TRUE.equals(p.getIsPrimary())) {
                    return p.getPhotoUrl();
                }
            }
            return photos.get(0).getPhotoUrl();
        }
        return null;
    }
    public void setPrimaryPhotoUrl(String primaryPhotoUrl) { this.primaryPhotoUrl = primaryPhotoUrl; }

    @Transient
    private String csvInterests;

    public void setInterests(String csv) {
        this.csvInterests = csv;
    }

    public String getInterests() {
        if (csvInterests != null && !csvInterests.trim().isEmpty()) {
            return csvInterests;
        }
        if (interests != null && !interests.isEmpty()) {
            return interests.stream().map(Interest::getName).collect(java.util.stream.Collectors.joining(", "));
        }
        if (user != null && user.getInterests() != null && !user.getInterests().isEmpty()) {
            return user.getInterests().stream().map(Interest::getName).collect(java.util.stream.Collectors.joining(", "));
        }
        return null;
    }

    public Set<Interest> getInterestsSet() { return interests; }
    public void setInterestsSet(Set<Interest> interests) { this.interests = interests; }

    public Integer calculateAge() {
        if (dateOfBirth == null) return null;
        LocalDate today = LocalDate.now();
        if (dateOfBirth.isAfter(today)) return null;
        return java.time.Period.between(dateOfBirth, today).getYears();
    }

    public int getAge() {
        Integer calculated = calculateAge();
        return calculated != null ? calculated : 0;
    }

    public boolean hasRequiredDiscoveryFields() {
        if (firstName == null || firstName.trim().isEmpty()) return false;
        if (lastName == null || lastName.trim().isEmpty()) return false;
        if (gender == null) return false;
        if (dateOfBirth == null || dateOfBirth.isAfter(LocalDate.now())) return false;
        Integer calculatedAge = calculateAge();
        return calculatedAge != null && calculatedAge >= 18;
    }
}
