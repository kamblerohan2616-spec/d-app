package com.letsmeet.service;

import com.letsmeet.dto.response.DailyIntroductionResponse;
import com.letsmeet.dto.response.UserProfileResponse;
import com.letsmeet.entity.*;
import com.letsmeet.entity.enums.Gender;
import com.letsmeet.entity.enums.ProfileVisibility;
import com.letsmeet.entity.enums.UserStatus;
import com.letsmeet.exception.ForbiddenException;
import com.letsmeet.exception.ResourceNotFoundException;
import com.letsmeet.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;

@Service
public class DailyIntroductionService {

    private final DailyIntroductionRepository dailyIntroductionRepository;
    private final UserRepository userRepository;
    private final UserProfileRepository profileRepository;
    private final UserPreferenceRepository preferenceRepository;
    private final LikeRepository likeRepository;
    private final BlockRepository blockRepository;
    private final CompatibilityService compatibilityService;
    private final UserProfileService userProfileService;
    private final MatchRepository matchRepository;

    public DailyIntroductionService(DailyIntroductionRepository dailyIntroductionRepository,
                                  UserRepository userRepository,
                                  UserProfileRepository profileRepository,
                                  UserPreferenceRepository preferenceRepository,
                                  LikeRepository likeRepository,
                                  BlockRepository blockRepository,
                                  CompatibilityService compatibilityService,
                                  UserProfileService userProfileService,
                                  MatchRepository matchRepository) {
        this.dailyIntroductionRepository = dailyIntroductionRepository;
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.preferenceRepository = preferenceRepository;
        this.likeRepository = likeRepository;
        this.blockRepository = blockRepository;
        this.compatibilityService = compatibilityService;
        this.userProfileService = userProfileService;
        this.matchRepository = matchRepository;
    }

    public static String scoreLabel(Integer score) {
        if (score == null) return "Compatibility Unavailable";
        if (score >= 85) return "Exceptional Match";
        if (score >= 70) return "Strong Resonance";
        if (score >= 50) return "Promising Alignment";
        return "Growth Potential";
    }

    @Transactional
    public List<DailyIntroductionResponse> getDailyIntroductions(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found"));

        if (Boolean.TRUE.equals(user.isDeleted()) || user.getStatus() == UserStatus.BANNED || user.getStatus() == UserStatus.SUSPENDED) {
            throw new ForbiddenException("Account is not active.");
        }

        LocalDate today = LocalDate.now();
        List<DailyIntroduction> existing = dailyIntroductionRepository
                .findByUserIdAndRecommendationDateOrderByRankOrderAsc(userId, today);

        if (!existing.isEmpty()) {
            return mapExistingIntroductions(userId, existing);
        }

        return generateAndPersistDailyIntroductions(userId, user, today);
    }

    private List<DailyIntroductionResponse> mapExistingIntroductions(Long userId, List<DailyIntroduction> list) {
        List<DailyIntroductionResponse> responses = new ArrayList<>();
        for (DailyIntroduction intro : list) {
            Long candidateId = intro.getCandidateUserId();
            User candidate = userRepository.findById(candidateId).orElse(null);
            if (candidate == null || Boolean.TRUE.equals(candidate.isDeleted()) ||
                    candidate.getStatus() == UserStatus.BANNED || candidate.getStatus() == UserStatus.SUSPENDED || Boolean.TRUE.equals(candidate.getIsIncognito())) {
                continue;
            }
            if (candidate.getPreference() != null) {
                if (candidate.getPreference().getProfileVisibility() == ProfileVisibility.HIDDEN) {
                    continue;
                }
                if (candidate.getPreference().getProfileVisibility() == ProfileVisibility.MATCHES_ONLY
                        && !isMutualMatch(userId, candidateId)) {
                    continue;
                }
            }
            if (blockRepository.isBlocked(userId, candidateId) || blockRepository.isBlocked(candidateId, userId)) {
                continue;
            }

            try {
                UserProfileResponse profile = userProfileService.getProfile(userId, candidateId);
                List<String> whyConnectList = intro.getWhyConnect() != null && !intro.getWhyConnect().isBlank()
                        ? Arrays.asList(intro.getWhyConnect().split("\\|\\|"))
                        : Collections.emptyList();

                DailyIntroductionResponse resp = new DailyIntroductionResponse(
                        candidateId,
                        profile,
                        intro.getCompatibilityScore(),
                        intro.getCompatibilityLabel(),
                        whyConnectList,
                        intro.getDistanceKm(),
                        intro.getRecommendationDate()
                );
                resp.setRelationshipIntentions(intro.getRelationshipIntentions());
                resp.setCoreValuesFamily(intro.getCoreValuesFamily());
                resp.setLifestylePillar(intro.getLifestylePillar());
                resp.setInterestsScore(intro.getInterestsScore());
                resp.setProximityScore(intro.getProximityScore());
                responses.add(resp);
            } catch (Exception ignored) {}
        }
        return responses;
    }

    private List<DailyIntroductionResponse> generateAndPersistDailyIntroductions(Long userId, User user, LocalDate today) {
        UserProfile userProfile = profileRepository.findByUserId(userId).orElse(null);
        UserPreference userPreference = preferenceRepository.findByUserId(userId).orElse(null);

        Set<Long> excludedIds = new HashSet<>();
        excludedIds.add(userId);

        // Exclude interacted members
        List<Like> interactions = likeRepository.findByUserId(userId);
        for (Like l : interactions) {
            if (l.getTargetUser() != null) {
                excludedIds.add(l.getTargetUser().getId());
            }
        }

        // Exclude blocked members
        excludedIds.addAll(blockRepository.findAllBlockedUserIdsForUser(userId));

        // Filter preferences (No gender restriction: anyone can match with anyone)
        Gender targetGender = null;
        int minAge = (userPreference != null && userPreference.getPreferredMinAge() != null) ? userPreference.getPreferredMinAge() : 18;
        int maxAge = (userPreference != null && userPreference.getPreferredMaxAge() != null) ? userPreference.getPreferredMaxAge() : 99;

        List<UserProfile> allCandidates = profileRepository.findAll();
        List<ScoredCandidate> scoredList = new ArrayList<>();

        for (UserProfile candidateProfile : allCandidates) {
            User candidateUser = candidateProfile.getUser();
            if (candidateUser == null || excludedIds.contains(candidateUser.getId())) {
                continue;
            }

            if (candidateUser.getStatus() != UserStatus.ACTIVE || Boolean.TRUE.equals(candidateUser.isDeleted())) {
                continue;
            }

            if (userPreference != null && Boolean.TRUE.equals(userPreference.getVerifiedOnly())) {
                boolean isVerifiedContact = Boolean.TRUE.equals(candidateUser.getEmailVerified())
                        || Boolean.TRUE.equals(candidateUser.getPhoneVerified());
                if (!isVerifiedContact) {
                    continue;
                }
            }

            if (!candidateProfile.hasRequiredDiscoveryFields()) {
                continue;
            }

            if (Boolean.TRUE.equals(candidateUser.getIsIncognito())) {
                continue;
            }

            UserPreference candPref = candidateUser.getPreference();
            if (candPref != null) {
                if (candPref.getProfileVisibility() == ProfileVisibility.HIDDEN) {
                    continue;
                }
                if (candPref.getProfileVisibility() == ProfileVisibility.MATCHES_ONLY
                        && !isMutualMatch(userId, candidateUser.getId())) {
                    continue;
                }
            }

            if (targetGender != null && targetGender != Gender.OTHER && candidateProfile.getGender() != targetGender) {
                continue;
            }

            if (candidateProfile.getAge() > 0) {
                int age = candidateProfile.getAge();
                if (age < minAge || age > maxAge) {
                    continue;
                }
            }

            // Calculate 5-pillar compatibility
            CompatibilityService.CompatibilityResult result = compatibilityService.calculateCompatibility(userProfile, candidateProfile);
            scoredList.add(new ScoredCandidate(candidateProfile, result));
        }

        // Sort deterministically by compatibility score descending
        scoredList.sort(Comparator.comparing((ScoredCandidate sc) -> sc.result.getScore(), Comparator.nullsLast(Comparator.reverseOrder())));

        // Pick top 5 candidates for daily curation
        int limit = Math.min(5, scoredList.size());
        List<DailyIntroductionResponse> responseList = new ArrayList<>();

        for (int i = 0; i < limit; i++) {
            ScoredCandidate sc = scoredList.get(i);
            Long candidateId = sc.profile.getUser().getId();
            String whyConnectJoined = sc.result.getWhyConnect() != null ? String.join("||", sc.result.getWhyConnect()) : "";
            String label = scoreLabel(sc.result.getScore());

            DailyIntroduction entity = new DailyIntroduction(
                    userId,
                    candidateId,
                    today,
                    sc.result.getScore(),
                    label,
                    whyConnectJoined,
                    sc.result.getDistanceKm(),
                    i + 1
            );
            entity.setRelationshipIntentions(sc.result.getRelationshipIntentions());
            entity.setCoreValuesFamily(sc.result.getCoreValuesFamily());
            entity.setLifestylePillar(sc.result.getLifestyle());
            entity.setInterestsScore(sc.result.getInterests());
            entity.setProximityScore(sc.result.getProximity());
            dailyIntroductionRepository.save(entity);

            try {
                UserProfileResponse profileDto = userProfileService.getProfile(userId, candidateId);
                responseList.add(initDailyResponse(candidateId, profileDto, sc.result, label, today));
            } catch (Exception ignored) {}
        }

        return responseList;
    }

    private boolean isMutualMatch(Long viewerId, Long candidateId) {
        return matchRepository.findActiveMatchBetweenUsers(viewerId, candidateId).isPresent();
    }

    private DailyIntroductionResponse initDailyResponse(Long candidateId, UserProfileResponse profileDto, CompatibilityService.CompatibilityResult result, String label, LocalDate date) {
        DailyIntroductionResponse r = new DailyIntroductionResponse(candidateId, profileDto, result.getScore(), label, result.getWhyConnect(), result.getDistanceKm(), date);
        r.setRelationshipIntentions(result.getRelationshipIntentions());
        r.setCoreValuesFamily(result.getCoreValuesFamily());
        r.setLifestylePillar(result.getLifestyle());
        r.setInterestsScore(result.getInterests());
        r.setProximityScore(result.getProximity());
        return r;
    }

    private static class ScoredCandidate {
        final UserProfile profile;
        final CompatibilityService.CompatibilityResult result;

        ScoredCandidate(UserProfile profile, CompatibilityService.CompatibilityResult result) {
            this.profile = profile;
            this.result = result;
        }
    }
}