package com.letsmeet.dto.response;

import com.letsmeet.entity.CompatibilityQuestionnaire;
import java.time.LocalDateTime;

public class CompatibilityQuestionnaireResponse {
    private Long id;
    private Long userId;
    private String relationshipIntention;
    private String relationshipTimeline;
    private String childrenExpectation;
    private String marriageExpectation;
    private String familyImportance;
    private String livingArrangements;
    private String smoking;
    private String drinking;
    private String fitness;
    private String sleepSchedule;
    private String workStyle;
    private String socialLifestyle;
    private String financialResponsibility;
    private String careerPriorities;
    private String communicationStyle;
    private String loyaltyExpectation;
    private String conflictHandling;
    private String travelStyle;
    private String foodPreference;
    private String entertainmentPreference;
    private String sportsActivity;
    private String musicPreference;
    private String primaryHobbies;
    private LocalDateTime updatedAt;

    public CompatibilityQuestionnaireResponse() {}

    public static CompatibilityQuestionnaireResponse fromEntity(CompatibilityQuestionnaire cq) {
        if (cq == null) return null;
        CompatibilityQuestionnaireResponse res = new CompatibilityQuestionnaireResponse();
        res.setId(cq.getId());
        res.setUserId(cq.getUserId());
        res.setRelationshipIntention(cq.getRelationshipIntention());
        res.setRelationshipTimeline(cq.getRelationshipTimeline());
        res.setChildrenExpectation(cq.getChildrenExpectation());
        res.setMarriageExpectation(cq.getMarriageExpectation());
        res.setFamilyImportance(cq.getFamilyImportance());
        res.setLivingArrangements(cq.getLivingArrangements());
        res.setSmoking(cq.getSmoking());
        res.setDrinking(cq.getDrinking());
        res.setFitness(cq.getFitness());
        res.setSleepSchedule(cq.getSleepSchedule());
        res.setWorkStyle(cq.getWorkStyle());
        res.setSocialLifestyle(cq.getSocialLifestyle());
        res.setFinancialResponsibility(cq.getFinancialResponsibility());
        res.setCareerPriorities(cq.getCareerPriorities());
        res.setCommunicationStyle(cq.getCommunicationStyle());
        res.setLoyaltyExpectation(cq.getLoyaltyExpectation());
        res.setConflictHandling(cq.getConflictHandling());
        res.setTravelStyle(cq.getTravelStyle());
        res.setFoodPreference(cq.getFoodPreference());
        res.setEntertainmentPreference(cq.getEntertainmentPreference());
        res.setSportsActivity(cq.getSportsActivity());
        res.setMusicPreference(cq.getMusicPreference());
        res.setPrimaryHobbies(cq.getPrimaryHobbies());
        res.setUpdatedAt(cq.getUpdatedAt());
        return res;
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

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}