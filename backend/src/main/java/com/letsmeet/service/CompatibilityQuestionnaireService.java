package com.letsmeet.service;

import com.letsmeet.dto.request.CompatibilityQuestionnaireRequest;
import com.letsmeet.dto.response.CompatibilityQuestionnaireResponse;
import com.letsmeet.entity.CompatibilityQuestionnaire;
import com.letsmeet.entity.UserProfile;
import com.letsmeet.entity.enums.RelationshipIntention;
import com.letsmeet.repository.CompatibilityQuestionnaireRepository;
import com.letsmeet.repository.UserProfileRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
public class CompatibilityQuestionnaireService {

    private final CompatibilityQuestionnaireRepository questionnaireRepository;
    private final UserProfileRepository profileRepository;

    public CompatibilityQuestionnaireService(CompatibilityQuestionnaireRepository questionnaireRepository,
                                            UserProfileRepository profileRepository) {
        this.questionnaireRepository = questionnaireRepository;
        this.profileRepository = profileRepository;
    }

    @Transactional(readOnly = true)
    public Optional<CompatibilityQuestionnaireResponse> getQuestionnaire(Long userId) {
        return questionnaireRepository.findByUserId(userId)
                .map(CompatibilityQuestionnaireResponse::fromEntity);
    }

    @Transactional
    public CompatibilityQuestionnaireResponse saveOrUpdateQuestionnaire(Long userId, CompatibilityQuestionnaireRequest req) {
        CompatibilityQuestionnaire cq = questionnaireRepository.findByUserId(userId)
                .orElseGet(() -> new CompatibilityQuestionnaire(userId));

        if (req.getRelationshipIntention() != null) cq.setRelationshipIntention(req.getRelationshipIntention());
        if (req.getRelationshipTimeline() != null) cq.setRelationshipTimeline(req.getRelationshipTimeline());
        if (req.getChildrenExpectation() != null) cq.setChildrenExpectation(req.getChildrenExpectation());
        if (req.getMarriageExpectation() != null) cq.setMarriageExpectation(req.getMarriageExpectation());
        if (req.getFamilyImportance() != null) cq.setFamilyImportance(req.getFamilyImportance());
        if (req.getLivingArrangements() != null) cq.setLivingArrangements(req.getLivingArrangements());
        if (req.getSmoking() != null) cq.setSmoking(req.getSmoking());
        if (req.getDrinking() != null) cq.setDrinking(req.getDrinking());
        if (req.getFitness() != null) cq.setFitness(req.getFitness());
        if (req.getSleepSchedule() != null) cq.setSleepSchedule(req.getSleepSchedule());
        if (req.getWorkStyle() != null) cq.setWorkStyle(req.getWorkStyle());
        if (req.getSocialLifestyle() != null) cq.setSocialLifestyle(req.getSocialLifestyle());
        if (req.getFinancialResponsibility() != null) cq.setFinancialResponsibility(req.getFinancialResponsibility());
        if (req.getCareerPriorities() != null) cq.setCareerPriorities(req.getCareerPriorities());
        if (req.getCommunicationStyle() != null) cq.setCommunicationStyle(req.getCommunicationStyle());
        if (req.getLoyaltyExpectation() != null) cq.setLoyaltyExpectation(req.getLoyaltyExpectation());
        if (req.getConflictHandling() != null) cq.setConflictHandling(req.getConflictHandling());
        if (req.getTravelStyle() != null) cq.setTravelStyle(req.getTravelStyle());
        if (req.getFoodPreference() != null) cq.setFoodPreference(req.getFoodPreference());
        if (req.getEntertainmentPreference() != null) cq.setEntertainmentPreference(req.getEntertainmentPreference());
        if (req.getSportsActivity() != null) cq.setSportsActivity(req.getSportsActivity());
        if (req.getMusicPreference() != null) cq.setMusicPreference(req.getMusicPreference());
        if (req.getPrimaryHobbies() != null) cq.setPrimaryHobbies(req.getPrimaryHobbies());

        CompatibilityQuestionnaire saved = questionnaireRepository.save(cq);

        // Synchronize with UserProfile
        profileRepository.findByUserId(userId).ifPresent(profile -> {
            boolean changed = false;
            if (req.getRelationshipIntention() != null) {
                try {
                    RelationshipIntention ri = RelationshipIntention.valueOf(req.getRelationshipIntention().toUpperCase().replace(" ", "_"));
                    profile.setRelationshipIntention(ri);
                    changed = true;
                } catch (Exception ignored) {}
            }
            if (req.getChildrenExpectation() != null || req.getMarriageExpectation() != null) {
                String fp = (req.getChildrenExpectation() != null ? req.getChildrenExpectation() : "") +
                        (req.getMarriageExpectation() != null ? " / " + req.getMarriageExpectation() : "");
                profile.setFamilyPlans(fp.trim());
                changed = true;
            }
            if (req.getSmoking() != null) {
                profile.setLifestyleSmoking(req.getSmoking());
                changed = true;
            }
            if (req.getDrinking() != null) {
                profile.setLifestyleDrinking(req.getDrinking());
                changed = true;
            }
            if (req.getFitness() != null) {
                profile.setLifestyleExercise(req.getFitness());
                changed = true;
            }
            if (changed) {
                profileRepository.save(profile);
            }
        });

        return CompatibilityQuestionnaireResponse.fromEntity(saved);
    }
}