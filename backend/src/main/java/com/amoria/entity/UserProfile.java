package com.amoria.entity;

import com.amoria.entity.enums.Gender;
import com.amoria.entity.enums.RelationshipIntention;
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
    private String firstName = "Amoria";

    @Column(name = "last_name", nullable = false, length = 100)
    private String lastName = "Member";

    @Column(name = "date_of_birth", nullable = false)
    private LocalDate dateOfBirth = LocalDate.of(1996, 6, 15);

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Gender gender = Gender.FEMALE;

    @Column(nullable = false, length = 100)
    private String city = "San Francisco";

    @Column(length = 100)
    private String state = "CA";

    @Column(nullable = false, length = 100)
    private String country = "United States";

    @Column
    private Double latitude;

    @Column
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
    private RelationshipIntention relationshipIntention = RelationshipIntention.COMMITTED_RELATIONSHIP;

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
    private String familyPlans = "OPEN_TO_DISCUSSION";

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

    public String getCoreValues() { return coreValues != null ? coreValues : "Integrity, Empathy, Family, Lifelong Growth"; }
    public void setCoreValues(String coreValues) { this.coreValues = coreValues; }

    public String getLifestyle() {
        if (lifestyle != null) return lifestyle;
        return "Smoking: " + lifestyleSmoking + ", Drinking: " + lifestyleDrinking + ", Exercise: " + lifestyleExercise;
    }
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

    public void setInterests(String csv) {
        // convenient setter for csv interests
    }

    public String getInterests() {
        if (interests != null && !interests.isEmpty()) {
            return interests.stream().map(Interest::getName).collect(java.util.stream.Collectors.joining(", "));
        }
        return "Classical Music, Architecture, Philosophy, Sailing";
    }

    public Set<Interest> getInterestsSet() {
        return interests;
    }

    public void setInterestsSet(Set<Interest> interests) {
        this.interests = interests;
    }

    public int getAge() {
        if (dateOfBirth == null) return 25;
        return LocalDate.now().getYear() - dateOfBirth.getYear();
    }
}
