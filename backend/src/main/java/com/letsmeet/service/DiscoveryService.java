package com.letsmeet.service;

import com.letsmeet.dto.response.DiscoveryProfileResponse;
import com.letsmeet.entity.*;
import com.letsmeet.entity.enums.ActionType;
import com.letsmeet.entity.enums.Gender;
import com.letsmeet.entity.enums.ProfileVisibility;
import com.letsmeet.entity.enums.RelationshipIntention;
import com.letsmeet.entity.enums.SectionPrivacy;
import com.letsmeet.entity.enums.UserStatus;
import com.letsmeet.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class DiscoveryService {

    private final UserRepository userRepository;
    private final UserProfileRepository profileRepository;
    private final UserPreferenceRepository preferenceRepository;
    private final UserPhotoRepository photoRepository;
    private final LikeRepository likeRepository;
    private final BlockRepository blockRepository;
    private final ProfileBoostRepository profileBoostRepository;
    private final CompatibilityService compatibilityService;
    private final MatchmakerRecommendationRepository matchmakerRecommendationRepository;
    private final MatchRepository matchRepository;

    @Autowired
    public DiscoveryService(UserRepository userRepository,
                            UserProfileRepository profileRepository,
                            UserPreferenceRepository preferenceRepository,
                            UserPhotoRepository photoRepository,
                            LikeRepository likeRepository,
                            BlockRepository blockRepository,
                            ProfileBoostRepository profileBoostRepository,
                            CompatibilityService compatibilityService,
                            MatchmakerRecommendationRepository matchmakerRecommendationRepository,
                            MatchRepository matchRepository) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.preferenceRepository = preferenceRepository;
        this.photoRepository = photoRepository;
        this.likeRepository = likeRepository;
        this.blockRepository = blockRepository;
        this.profileBoostRepository = profileBoostRepository;
        this.compatibilityService = compatibilityService;
        this.matchmakerRecommendationRepository = matchmakerRecommendationRepository;
        this.matchRepository = matchRepository;
    }

    public DiscoveryService(UserRepository userRepository,
                            UserProfileRepository profileRepository,
                            UserPreferenceRepository preferenceRepository,
                            UserPhotoRepository photoRepository,
                            LikeRepository likeRepository,
                            BlockRepository blockRepository,
                            ProfileBoostRepository profileBoostRepository,
                            CompatibilityService compatibilityService) {
        this(userRepository, profileRepository, preferenceRepository, photoRepository,
             likeRepository, blockRepository, profileBoostRepository, compatibilityService, null, null);
    }

    @Transactional(readOnly = true)
    public List<DiscoveryProfileResponse> getDiscoveryCandidates(Long currentUserId, Integer minAge, Integer maxAge, String genderStr, String intentionStr) {
        return getDiscoveryCandidatesFiltered(currentUserId, minAge, maxAge, genderStr, intentionStr,
                null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
                false, false);
    }

    @Transactional(readOnly = true)
    public List<DiscoveryProfileResponse> getDiscoveryCandidatesFiltered(
            Long currentUserId,
            Integer minAge,
            Integer maxAge,
            String genderStr,
            String intentionStr,
            String maritalStatusStr,
            String childrenStatusStr,
            String wantsChildrenStr,
            String remarriageTimelineStr,
            String cityStr,
            String stateStr,
            String countryStr,
            Integer distanceKm,
            String smokingStr,
            String drinkingStr,
            String religionStr,
            String communityStr,
            String motherTongueStr,
            String educationStr,
            String sectionStr
    ) {
        return getDiscoveryCandidatesFiltered(
                currentUserId, minAge, maxAge, genderStr, intentionStr,
                maritalStatusStr, childrenStatusStr, wantsChildrenStr, remarriageTimelineStr,
                cityStr, stateStr, countryStr, distanceKm, smokingStr, drinkingStr,
                religionStr, communityStr, motherTongueStr, educationStr, sectionStr,
                true, false
        );
    }

    @Transactional(readOnly = true)
    public List<DiscoveryProfileResponse> getDiscoveryCandidatesFiltered(
            Long currentUserId,
            Integer minAge,
            Integer maxAge,
            String genderStr,
            String intentionStr,
            String maritalStatusStr,
            String childrenStatusStr,
            String wantsChildrenStr,
            String remarriageTimelineStr,
            String cityStr,
            String stateStr,
            String countryStr,
            Integer distanceKm,
            String smokingStr,
            String drinkingStr,
            String religionStr,
            String communityStr,
            String motherTongueStr,
            String educationStr,
            String sectionStr,
            boolean allProfiles,
            boolean includeInteracted
    ) {
        UserProfile currentProfile = profileRepository.findByUserId(currentUserId).orElse(null);
        UserPreference currentPreference = preferenceRepository.findByUserId(currentUserId).orElse(null);

        // 1. Gather all excluded IDs and existing interactions
        Set<Long> excludedIds = new HashSet<>();
        excludedIds.add(currentUserId);

        Map<Long, Like> userInteractions = new HashMap<>();
        List<Like> interactions = likeRepository.findByUserId(currentUserId);
        for (Like l : interactions) {
            if (l.getTargetUser() != null) {
                userInteractions.put(l.getTargetUser().getId(), l);
                if (!includeInteracted) {
                    excludedIds.add(l.getTargetUser().getId());
                }
            }
        }

        excludedIds.addAll(blockRepository.findAllBlockedUserIdsForUser(currentUserId));

        // 2. Determine filter criteria (No gender restriction: anyone can match with anyone)
        Gender targetGender = null;
        if (genderStr != null && !genderStr.trim().isEmpty() && !"ALL".equalsIgnoreCase(genderStr.trim())) {
            try { targetGender = Gender.valueOf(genderStr.toUpperCase()); } catch (Exception ignored) {}
        }


        Integer filterMinAge = minAge != null ? minAge : (!allProfiles && currentPreference != null ? currentPreference.getPreferredMinAge() : null);
        Integer filterMaxAge = maxAge != null ? maxAge : (!allProfiles && currentPreference != null ? currentPreference.getPreferredMaxAge() : null);

        RelationshipIntention intentionFilter = null;
        if (intentionStr != null && !intentionStr.trim().isEmpty()) {
            try { intentionFilter = RelationshipIntention.valueOf(intentionStr.toUpperCase()); } catch (Exception ignored) {}
        } else if (!allProfiles && currentPreference != null && currentPreference.getRelationshipIntention() != null) {
            intentionFilter = currentPreference.getRelationshipIntention();
        }

        Integer maxDistKm = distanceKm != null ? distanceKm : (!allProfiles && currentPreference != null && currentPreference.getMaxDistanceKm() != null
                ? currentPreference.getMaxDistanceKm() : null);

        // 3. Query candidate profiles
        List<UserProfile> allCandidates = profileRepository.findAll();
        List<UserProfile> validCandidates = new ArrayList<>();
        List<Long> validUserIds = new ArrayList<>();
        Set<Long> seenCandidateUserIds = new HashSet<>();

        for (UserProfile candidateProfile : allCandidates) {
            User candidateUser = candidateProfile.getUser();
            if (candidateUser == null || excludedIds.contains(candidateUser.getId())) {
                continue;
            }
            if (!seenCandidateUserIds.add(candidateUser.getId())) {
                continue;
            }
            if (blockRepository.isBlocked(candidateUser.getId(), currentUserId)) {
                continue;
            }

            if (Boolean.TRUE.equals(candidateUser.getIsIncognito())) {
                continue;
            }

            // EXACT DISCOVERY ELIGIBILITY RULE:
            // 1. Account status ACTIVE and not deleted
            // 2. Email or Phone verified (confirms communication ownership, NO Gov-ID/admin queue required)
            // 3. Required profile fields: firstName, lastName, gender, dateOfBirth
            // 4. Server-calculated age >= 18
            if (candidateUser.getStatus() != UserStatus.ACTIVE || Boolean.TRUE.equals(candidateUser.isDeleted())) {
                continue;
            }

            if (currentPreference != null && Boolean.TRUE.equals(currentPreference.getVerifiedOnly())) {
                boolean isVerifiedContact = Boolean.TRUE.equals(candidateUser.getEmailVerified())
                        || Boolean.TRUE.equals(candidateUser.getPhoneVerified());
                if (!isVerifiedContact) {
                    continue;
                }
            }

            if (!candidateProfile.hasRequiredDiscoveryFields()) {
                continue;
            }

            UserPreference candPref = candidateUser.getPreference();
            if (candPref != null) {
                if (candPref.getProfileVisibility() == ProfileVisibility.HIDDEN) {
                    continue;
                }
                if (candPref.getProfileVisibility() == ProfileVisibility.MATCHES_ONLY
                        && !isMutualMatch(currentUserId, candidateUser.getId())) {
                    continue;
                }
            }

            if (targetGender != null && targetGender != Gender.OTHER && candidateProfile.getGender() != targetGender) {
                continue;
            }

            Integer age = candidateProfile.getAge();
            if (age != null && ((filterMinAge != null && age < filterMinAge) || (filterMaxAge != null && age > filterMaxAge))) {
                continue;
            }

            if (intentionFilter != null && candidateProfile.getRelationshipIntention() != null
                    && candidateProfile.getRelationshipIntention() != intentionFilter) {
                continue;
            }

            // Marital status filter
            if (maritalStatusStr != null && !maritalStatusStr.isBlank()) {
                if (candidateProfile.getMaritalStatus() == null ||
                    !candidateProfile.getMaritalStatus().name().equalsIgnoreCase(maritalStatusStr.trim())) {
                    continue;
                }
            }

            // Children status filter
            if (childrenStatusStr != null && !childrenStatusStr.isBlank()) {
                if (candidateProfile.getChildrenStatus() == null ||
                    !candidateProfile.getChildrenStatus().name().equalsIgnoreCase(childrenStatusStr.trim())) {
                    continue;
                }
            }

            // Future children filter
            if (wantsChildrenStr != null && !wantsChildrenStr.isBlank()) {
                if (candidateProfile.getFutureChildrenPreference() == null ||
                    !candidateProfile.getFutureChildrenPreference().name().equalsIgnoreCase(wantsChildrenStr.trim())) {
                    continue;
                }
            }

            // Remarriage timeline filter
            if (remarriageTimelineStr != null && !remarriageTimelineStr.isBlank()) {
                if (candidateProfile.getRemarriageTimeline() == null ||
                    !candidateProfile.getRemarriageTimeline().name().equalsIgnoreCase(remarriageTimelineStr.trim())) {
                    continue;
                }
            }

            // City filter
            if (cityStr != null && !cityStr.isBlank()) {
                if (candidateProfile.getCity() == null ||
                    !candidateProfile.getCity().equalsIgnoreCase(cityStr.trim())) {
                    continue;
                }
            }

            // State filter
            if (stateStr != null && !stateStr.isBlank()) {
                if (candidateProfile.getState() == null ||
                    !candidateProfile.getState().equalsIgnoreCase(stateStr.trim())) {
                    continue;
                }
            }

            // Country filter
            if (countryStr != null && !countryStr.isBlank()) {
                if (candidateProfile.getCountry() == null ||
                    !candidateProfile.getCountry().equalsIgnoreCase(countryStr.trim())) {
                    continue;
                }
            }

            // Lifestyle Smoking filter
            if (smokingStr != null && !smokingStr.isBlank()) {
                if (candidateProfile.getLifestyleSmoking() == null ||
                    !candidateProfile.getLifestyleSmoking().equalsIgnoreCase(smokingStr.trim())) {
                    continue;
                }
            }

            // Lifestyle Drinking filter
            if (drinkingStr != null && !drinkingStr.isBlank()) {
                if (candidateProfile.getLifestyleDrinking() == null ||
                    !candidateProfile.getLifestyleDrinking().equalsIgnoreCase(drinkingStr.trim())) {
                    continue;
                }
            }

            // Religion filter
            if (religionStr != null && !religionStr.isBlank()) {
                if (candidateProfile.getReligion() == null ||
                    !candidateProfile.getReligion().equalsIgnoreCase(religionStr.trim())) {
                    continue;
                }
            }

            // Community filter
            if (communityStr != null && !communityStr.isBlank()) {
                if (candidateProfile.getCommunity() == null ||
                    !candidateProfile.getCommunity().equalsIgnoreCase(communityStr.trim())) {
                    continue;
                }
            }

            // Mother tongue filter
            if (motherTongueStr != null && !motherTongueStr.isBlank()) {
                if (candidateProfile.getMotherTongue() == null ||
                    !candidateProfile.getMotherTongue().equalsIgnoreCase(motherTongueStr.trim())) {
                    continue;
                }
            }

            // Education filter
            if (educationStr != null && !educationStr.isBlank()) {
                if (candidateProfile.getEducation() == null ||
                    !candidateProfile.getEducation().equalsIgnoreCase(educationStr.trim())) {
                    continue;
                }
            }

            // Dealbreaker check (only applies in preference-driven discovery mode)
            if (!allProfiles && isDealbreakerViolated(currentPreference, candidateProfile)) {
                continue;
            }

            // Distance filter
            if (maxDistKm != null
                    && CompatibilityService.isValidCoordinate(currentProfile != null ? currentProfile.getLatitude() : null, currentProfile != null ? currentProfile.getLongitude() : null)
                    && CompatibilityService.isValidCoordinate(candidateProfile.getLatitude(), candidateProfile.getLongitude())) {
                double dist = CompatibilityService.calculateHaversineDistanceKm(
                        currentProfile.getLatitude(), currentProfile.getLongitude(),
                        candidateProfile.getLatitude(), candidateProfile.getLongitude());
                if (dist > maxDistKm) {
                    continue;
                }
            }

            validCandidates.add(candidateProfile);
            validUserIds.add(candidateUser.getId());
        }

        // 4. Batch fetch photos
        Map<Long, List<UserPhoto>> photosByUser = new HashMap<>();
        if (!validUserIds.isEmpty()) {
            List<UserPhoto> allCandidatePhotos = photoRepository.findByUserIdIn(validUserIds);
            for (UserPhoto p : allCandidatePhotos) {
                if (p.getUser() != null) {
                    photosByUser.computeIfAbsent(p.getUser().getId(), k -> new ArrayList<>()).add(p);
                }
            }
        }

        List<DiscoveryProfileResponse> rankedCandidates = new ArrayList<>();
        Instant now = Instant.now();

        for (UserProfile candidateProfile : validCandidates) {
            User candidateUser = candidateProfile.getUser();

            CompatibilityService.CompatibilityResult result = null;
            try {
                result = compatibilityService.calculateCompatibility(currentProfile, candidateProfile);
            } catch (Exception ex) {
                // Do not suppress candidates when recommendation computation fails
            }
            Integer organicScore = result != null ? result.getScore() : null;

            Like prevInteraction = userInteractions.get(candidateUser.getId());
            boolean isBoosted = profileBoostRepository.hasActiveBoost(candidateUser.getId(), now);
            double rankingScore = organicScore != null
                    ? organicScore + (isBoosted ? 15.0 : 0.0)
                    : (isBoosted ? 15.0 : 0.0);

            DiscoveryProfileResponse item = new DiscoveryProfileResponse();
            item.setId(candidateUser.getId());
            item.setFullName(candidateUser.getFullName());
            item.setName(candidateUser.getFullName());
            UserPreference candidatePreference = candidateUser.getPreference();
            boolean isOwner = currentUserId.equals(candidateUser.getId());
            boolean isMatched = isMutualMatch(currentUserId, candidateUser.getId());

            item.setAge(candidatePreference != null && Boolean.TRUE.equals(candidatePreference.getHideAge()) && !isOwner ? 0 : candidateProfile.getAge());
            item.setGender(candidateProfile.getGender() != null ? candidateProfile.getGender().name() : null);
            item.setOccupation(candidatePreference != null && Boolean.TRUE.equals(candidatePreference.getHideProfession()) && !isOwner
                    ? null : candidateProfile.getOccupation());
            item.setCity(candidateProfile.getCity());
            item.setState(candidateProfile.getState());
            item.setCountry(candidateProfile.getCountry());
            item.setBio(candidateProfile.getBio());
            item.setRelationshipIntention(candidateProfile.getRelationshipIntention() != null ? candidateProfile.getRelationshipIntention().name() : null);
            item.setCoreValues(candidateProfile.getCoreValues());
            item.setFamilyPlans(candidateProfile.getFamilyPlans());
            item.setLifestyle(candidateProfile.getLifestyle());
            item.setInterests(candidateProfile.getInterests());
            item.setVerified(candidateUser.isVerified());
            item.setEmailVerified(Boolean.TRUE.equals(candidateUser.getEmailVerified()));
            item.setCompatibilityScore(organicScore);
            item.setDiscoveryRankingScore(rankingScore);
            if (prevInteraction != null) {
                item.setPreviousAction(prevInteraction.getActionType() != null ? prevInteraction.getActionType().name() : null);
                item.setLiked(prevInteraction.getActionType() == ActionType.LIKE || prevInteraction.getActionType() == ActionType.SPECIAL_INTEREST);
            } else {
                item.setPreviousAction(null);
                item.setLiked(false);
            }
            item.setMatched(isMatched);
            if (result != null) {
                item.setDistanceKm(result.getDistanceKm());
                item.setWhyConnect(result.getWhyConnect());
                item.setRelationshipIntentions(result.getRelationshipIntentions());
                item.setCoreValuesFamily(result.getCoreValuesFamily());
                item.setLifestylePillar(result.getLifestyle());
                item.setInterestsScore(result.getInterests());
                item.setProximityScore(result.getProximity());
            }

            // Second-Chance / Remarriage Profile Fields
            boolean familyPrivate = !isOwner && !isMatched && (candidateProfile.getFamilyChildrenPrivacy() == SectionPrivacy.PRIVATE
                    || candidateProfile.getFamilyChildrenPrivacy() == SectionPrivacy.MATCHES_ONLY);
            boolean remarriagePrivate = !isOwner && !isMatched && (candidateProfile.getRemarriagePrivacy() == SectionPrivacy.PRIVATE
                    || candidateProfile.getRemarriagePrivacy() == SectionPrivacy.MATCHES_ONLY);
            item.setMaritalStatus(remarriagePrivate ? null : (candidateProfile.getMaritalStatus() != null ? candidateProfile.getMaritalStatus().name() : null));
            item.setChildrenStatus(familyPrivate ? null : (candidateProfile.getChildrenStatus() != null ? candidateProfile.getChildrenStatus().name() : null));
            item.setChildrenCount(familyPrivate ? null : candidateProfile.getChildrenCount());
            item.setFutureChildrenPreference(familyPrivate ? null : (candidateProfile.getFutureChildrenPreference() != null ? candidateProfile.getFutureChildrenPreference().name() : null));
            item.setRemarriageTimeline(remarriagePrivate ? null : (candidateProfile.getRemarriageTimeline() != null ? candidateProfile.getRemarriageTimeline().name() : null));
            item.setReligion(candidateProfile.getReligion());
            item.setCommunity(candidateProfile.getCommunity());
            item.setMotherTongue(candidateProfile.getMotherTongue());

            List<UserPhoto> candPhotos = photosByUser.getOrDefault(candidateUser.getId(), Collections.emptyList());
            candPhotos.sort(Comparator.comparingInt(UserPhoto::getDisplayOrder));

            String primaryUrl = candPhotos.stream()
                    .filter(p -> Boolean.TRUE.equals(p.getIsPrimary()) && !p.isPrivate() && p.isApproved())
                    .map(UserPhoto::getPhotoUrl)
                    .findFirst()
                    .orElseGet(() -> candPhotos.stream()
                            .filter(p -> !p.isPrivate() && p.isApproved())
                            .map(UserPhoto::getPhotoUrl)
                            .findFirst()
                            .orElse(null));
            item.setPrimaryPhotoUrl(primaryUrl);

            List<String> photoUrls = candPhotos.stream()
                    .filter(p -> !p.isPrivate() && p.isApproved())
                    .map(UserPhoto::getPhotoUrl)
                    .collect(Collectors.toList());

            if (candidatePreference != null && Boolean.TRUE.equals(candidatePreference.getHideDistance()) && !isOwner) {
                item.setDistanceKm(null);
            }
            item.setPhotos(photoUrls);

            rankedCandidates.add(item);
        }

        // Section filtering & sorting
        Comparator<DiscoveryProfileResponse> defaultComparator = (a, b) -> {
            boolean aInteracted = a.getPreviousAction() != null;
            boolean bInteracted = b.getPreviousAction() != null;
            if (aInteracted != bInteracted) {
                return aInteracted ? 1 : -1;
            }
            return Double.compare(b.getDiscoveryRankingScore(), a.getDiscoveryRankingScore());
        };

        if (sectionStr != null && !sectionStr.isBlank()) {
            switch (sectionStr.toLowerCase()) {
                case "highest_compatibility":
                    rankedCandidates.sort(Comparator.comparing(
                            DiscoveryProfileResponse::getCompatibilityScore,
                            Comparator.nullsLast(Comparator.reverseOrder())));
                    break;
                case "nearby":
                    rankedCandidates = rankedCandidates.stream()
                            .filter(c -> c.getDistanceKm() != null)
                            .sorted(Comparator.comparingInt(DiscoveryProfileResponse::getDistanceKm))
                            .collect(Collectors.toList());
                    break;
                case "same_intent":
                    if (currentProfile != null && currentProfile.getRelationshipIntention() != null) {
                        String myIntent = currentProfile.getRelationshipIntention().name();
                        rankedCandidates = rankedCandidates.stream()
                                .filter(c -> myIntent.equalsIgnoreCase(c.getRelationshipIntention()))
                                .collect(Collectors.toList());
                    }
                    break;
                case "shared_values":
                    rankedCandidates = rankedCandidates.stream()
                            .filter(c -> c.getCoreValuesFamily() != null && c.getCoreValuesFamily() >= 65)
                            .sorted((a, b) -> Integer.compare(b.getCoreValuesFamily(), a.getCoreValuesFamily()))
                            .collect(Collectors.toList());
                    break;
                case "similar_lifestyle":
                    rankedCandidates = rankedCandidates.stream()
                            .filter(c -> c.getLifestylePillar() != null && c.getLifestylePillar() >= 65)
                            .sorted((a, b) -> Integer.compare(b.getLifestylePillar(), a.getLifestylePillar()))
                            .collect(Collectors.toList());
                    break;
                case "shared_interests":
                    rankedCandidates = rankedCandidates.stream()
                            .filter(c -> c.getInterestsScore() != null && c.getInterestsScore() >= 60)
                            .sorted((a, b) -> Integer.compare(b.getInterestsScore(), a.getInterestsScore()))
                            .collect(Collectors.toList());
                    break;
                default:
                    rankedCandidates.sort(defaultComparator);
                    break;
            }
        } else {
            rankedCandidates.sort(defaultComparator);
        }

        return rankedCandidates;
    }

    private boolean isMutualMatch(Long viewerId, Long candidateId) {
        return matchRepository != null
                && matchRepository.findActiveMatchBetweenUsers(viewerId, candidateId).isPresent();
    }

    private boolean isDealbreakerViolated(UserPreference preference, UserProfile candidate) {
        if (preference == null || preference.getDealbreakers() == null || preference.getDealbreakers().trim().isEmpty()) {
            return false;
        }

        String dealbreakersLower = preference.getDealbreakers().toLowerCase();

        // 1. Smoking dealbreaker
        if ((dealbreakersLower.contains("smoking") || dealbreakersLower.contains("no_smoking") || dealbreakersLower.contains("non_smoker"))
                && candidate.getLifestyleSmoking() != null) {
            String smoking = candidate.getLifestyleSmoking().toUpperCase();
            if (!smoking.equals("NEVER") && !smoking.equals("NO")) {
                return true;
            }
        }

        // 2. Heavy drinking dealbreaker
        if ((dealbreakersLower.contains("drinking") || dealbreakersLower.contains("no_drinking") || dealbreakersLower.contains("sober"))
                && candidate.getLifestyleDrinking() != null) {
            String drinking = candidate.getLifestyleDrinking().toUpperCase();
            if (drinking.contains("HEAVY") || drinking.contains("FREQUENTLY") || drinking.contains("DAILY")) {
                return true;
            }
        }

        // 3. Family plans / children dealbreaker
        if (dealbreakersLower.contains("no_children") || dealbreakersLower.contains("does_not_want_children")) {
            if (candidate.getFamilyPlans() != null) {
                String plans = candidate.getFamilyPlans().toUpperCase();
                if (plans.contains("WANTS") || plans.contains("DEFINITELY") || plans.contains("HAVE_AND_WANT_MORE")) {
                    return true;
                }
            }
        } else if (dealbreakersLower.contains("wants_children") || dealbreakersLower.contains("must_want_children")) {
            if (candidate.getFamilyPlans() != null) {
                String plans = candidate.getFamilyPlans().toUpperCase();
                if (plans.contains("NEVER") || plans.contains("DOES_NOT_WANT") || plans.contains("NO_CHILDREN")) {
                    return true;
                }
            }
        }

        return false;
    }
}
