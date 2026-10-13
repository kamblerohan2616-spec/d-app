package com.letsmeet.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "compatibility_questionnaires", indexes = {
        @Index(name = "idx_cq_user_id", columnList = "user_id")
})
public class CompatibilityQuestionnaire {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false, unique = true)
    private Long userId;

    // Pillar 1: Relationship Intention
    @Column(name = "relationship_intention", length = 100)
    private String relationshipIntention;

    @Column(name = "relationship_timeline", length = 100)
    private String relationshipTimeline;

    // Pillar 2: Family & Future Plans
    @Column(name = "children_expectation", length = 100)
    private String childrenExpectation;

    @Column(name = "marriage_expectation", length = 100)
    private String marriageExpectation;

    @Column(name = "family_importance", length = 100)
    private String familyImportance;

    @Column(name = "living_arrangements", length = 100)
    private String livingArrangements;

    // Pillar 3: Lifestyle Rhythms
    @Column(name = "smoking", length = 100)
    private String smoking;

    @Column(name = "drinking", length = 100)
    private String drinking;

    @Column(name = "fitness", length = 100)
    private String fitness;

    @Column(name = "sleep_schedule", length = 100)
    private String sleepSchedule;

    @Column(name = "work_style", length = 100)
    private String workStyle;

    @Column(name = "social_lifestyle", length = 100)
    private String socialLifestyle;

    // Pillar 4: Values & Principles
    @Column(name = "financial_responsibility", length = 100)
    private String financialResponsibility;

    @Column(name = "career_priorities", length = 100)
    private String careerPriorities;

    @Column(name = "communication_style", length = 100)
    private String communicationStyle;

    @Column(name = "loyalty_expectation", length = 100)
    private String loyaltyExpectation;

    @Column(name = "conflict_handling", length = 100)
    private String conflictHandling;

    // Pillar 5: Interests & Passions
    @Column(name = "travel_style", length = 150)
    private String travelStyle;

    @Column(name = "food_preference", length = 150)
    private String foodPreference;

    @Column(name = "entertainment_preference", length = 150)
    private String entertainmentPreference;

    @Column(name = "sports_activity", length = 150)
    private String sportsActivity;

    @Column(name = "music_preference", length = 150)
    private String musicPreference;

    @Column(name = "primary_hobbies", length = 255)
    private String primaryHobbies;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public CompatibilityQuestionnaire() {}

    public CompatibilityQuestionnaire(Long userId) {
        this.userId = userId;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getRelationshipIntention() { return relationshipIntention; }
    public void setRelationshipIntention(String relationshipIntention) { this.relationshipIntention = relationshipIntention; }

    public String getRelationshipTimeline() { return relationshipTimeline; }
    public void setRelationshipTimeline(String relationshipTimeline) { this.relationshipTimeline = relationshipTimeline; }

    public String getChildrenExpectation() { return childrenExpectation; }
    public void setChildrenExpectation(String childrenExpectation) { this.childrenExpectation = childrenExpectation; }

    public String getMarriageExpectation() { return marriageExpectation; }
    public void setMarriageExpectation(String marriageExpectation) { this.marriageExpectation = marriageExpectation; }

    public String getFamilyImportance() { return familyImportance; }
    public void setFamilyImportance(String familyImportance) { this.familyImportance = familyImportance; }

    public String getLivingArrangements() { return livingArrangements; }
    public void setLivingArrangements(String livingArrangements) { this.livingArrangements = livingArrangements; }

    public String getSmoking() { return smoking; }
    public void setSmoking(String smoking) { this.smoking = smoking; }

    public String getDrinking() { return drinking; }
    public void setDrinking(String drinking) { this.drinking = drinking; }

    public String getFitness() { return fitness; }
    public void setFitness(String fitness) { this.fitness = fitness; }

    public String getSleepSchedule() { return sleepSchedule; }
    public void setSleepSchedule(String sleepSchedule) { this.sleepSchedule = sleepSchedule; }

    public String getWorkStyle() { return workStyle; }
    public void setWorkStyle(String workStyle) { this.workStyle = workStyle; }

    public String getSocialLifestyle() { return socialLifestyle; }
    public void setSocialLifestyle(String socialLifestyle) { this.socialLifestyle = socialLifestyle; }

    public String getFinancialResponsibility() { return financialResponsibility; }
    public void setFinancialResponsibility(String financialResponsibility) { this.financialResponsibility = financialResponsibility; }

    public String getCareerPriorities() { return careerPriorities; }
    public void setCareerPriorities(String careerPriorities) { this.careerPriorities = careerPriorities; }

    public String getCommunicationStyle() { return communicationStyle; }
    public void setCommunicationStyle(String communicationStyle) { this.communicationStyle = communicationStyle; }

    public String getLoyaltyExpectation() { return loyaltyExpectation; }
    public void setLoyaltyExpectation(String loyaltyExpectation) { this.loyaltyExpectation = loyaltyExpectation; }

    public String getConflictHandling() { return conflictHandling; }
    public void setConflictHandling(String conflictHandling) { this.conflictHandling = conflictHandling; }

    public String getTravelStyle() { return travelStyle; }
    public void setTravelStyle(String travelStyle) { this.travelStyle = travelStyle; }

    public String getFoodPreference() { return foodPreference; }
    public void setFoodPreference(String foodPreference) { this.foodPreference = foodPreference; }

    public String getEntertainmentPreference() { return entertainmentPreference; }
    public void setEntertainmentPreference(String entertainmentPreference) { this.entertainmentPreference = entertainmentPreference; }

    public String getSportsActivity() { return sportsActivity; }
    public void setSportsActivity(String sportsActivity) { this.sportsActivity = sportsActivity; }

    public String getMusicPreference() { return musicPreference; }
    public void setMusicPreference(String musicPreference) { this.musicPreference = musicPreference; }

    public String getPrimaryHobbies() { return primaryHobbies; }
    public void setPrimaryHobbies(String primaryHobbies) { this.primaryHobbies = primaryHobbies; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}