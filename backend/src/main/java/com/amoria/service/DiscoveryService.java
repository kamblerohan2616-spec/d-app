package com.amoria.service;

import com.amoria.dto.response.DiscoveryProfileResponse;
import com.amoria.entity.Like;
import com.amoria.entity.User;
import com.amoria.entity.UserPhoto;
import com.amoria.entity.UserPreference;
import com.amoria.entity.UserProfile;
import com.amoria.entity.enums.Gender;
import com.amoria.entity.enums.RelationshipIntention;
import com.amoria.entity.enums.UserStatus;
import com.amoria.repository.BlockRepository;
import com.amoria.repository.LikeRepository;
import com.amoria.repository.ProfileBoostRepository;
import com.amoria.repository.UserPhotoRepository;
import com.amoria.repository.UserPreferenceRepository;
import com.amoria.repository.UserProfileRepository;
import com.amoria.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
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

    public DiscoveryService(UserRepository userRepository,
                            UserProfileRepository profileRepository,
                            UserPreferenceRepository preferenceRepository,
                            UserPhotoRepository photoRepository,
                            LikeRepository likeRepository,
                            BlockRepository blockRepository,
                            ProfileBoostRepository profileBoostRepository,
                            CompatibilityService compatibilityService) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.preferenceRepository = preferenceRepository;
        this.photoRepository = photoRepository;
        this.likeRepository = likeRepository;
        this.blockRepository = blockRepository;
        this.profileBoostRepository = profileBoostRepository;
        this.compatibilityService = compatibilityService;
    }

    @Transactional(readOnly = true)
    public List<DiscoveryProfileResponse> getDiscoveryCandidates(Long currentUserId, Integer minAge, Integer maxAge, String genderStr, String intentionStr) {
        UserProfile currentProfile = profileRepository.findByUserId(currentUserId).orElse(null);
        UserPreference currentPreference = preferenceRepository.findByUserId(currentUserId).orElse(null);

        // 1. Gather all excluded IDs
        Set<Long> excludedIds = new HashSet<>();
        excludedIds.add(currentUserId);

        // Exclude users already liked or passed
        List<Like> interactions = likeRepository.findByUserId(currentUserId);
        for (Like l : interactions) {
            excludedIds.add(l.getTargetUser().getId());
        }

        // Exclude blocked users (both initiated by or targeted at current user)
        excludedIds.addAll(blockRepository.findAllBlockedUserIdsForUser(currentUserId));

        // 2. Determine filter criteria (use request params if supplied, else user preference)
        Gender targetGender = null;
        if (genderStr != null && !genderStr.trim().isEmpty()) {
            try { targetGender = Gender.valueOf(genderStr.toUpperCase()); } catch (Exception ignored) {}
        } else if (currentPreference != null && currentPreference.getPreferredGender() != null) {
            targetGender = currentPreference.getPreferredGender();
        }

        int filterMinAge = minAge != null ? minAge : (currentPreference != null ? currentPreference.getPreferredMinAge() : 18);
        int filterMaxAge = maxAge != null ? maxAge : (currentPreference != null ? currentPreference.getPreferredMaxAge() : 99);

        RelationshipIntention intentionFilter = null;
        if (intentionStr != null && !intentionStr.trim().isEmpty()) {
            try { intentionFilter = RelationshipIntention.valueOf(intentionStr.toUpperCase()); } catch (Exception ignored) {}
        } else if (currentPreference != null && currentPreference.getRelationshipIntention() != null) {
            intentionFilter = currentPreference.getRelationshipIntention();
        }

        int maxDistKm = (currentPreference != null && currentPreference.getMaxDistanceKm() != null)
                ? currentPreference.getMaxDistanceKm() : 100;

        // 3. Query candidate profiles
        List<UserProfile> allCandidates = profileRepository.findAll();
        List<UserProfile> validCandidates = new ArrayList<>();
        List<Long> validUserIds = new ArrayList<>();

        for (UserProfile candidateProfile : allCandidates) {
            User candidateUser = candidateProfile.getUser();
            if (candidateUser == null || excludedIds.contains(candidateUser.getId())) {
                continue;
            }

            // Strictly require ACTIVE status AND identity verified (unverified, banned, or suspended users are excluded)
            if (candidateUser.getStatus() != UserStatus.ACTIVE || !candidateUser.isVerified()) {
                continue;
            }

            // Gender hard filter
            if (targetGender != null && targetGender != Gender.OTHER && candidateProfile.getGender() != targetGender) {
                continue;
            }

            // Age hard filter
            Integer age = candidateProfile.getAge();
            if (age != null && (age < filterMinAge || age > filterMaxAge)) {
                continue;
            }

            // Relationship Intention hard filter
            if (intentionFilter != null && candidateProfile.getRelationshipIntention() != null
                    && candidateProfile.getRelationshipIntention() != intentionFilter) {
                continue;
            }

            // Hard Dealbreaker check
            if (isDealbreakerViolated(currentPreference, candidateProfile)) {
                continue;
            }

            // Distance hard filter (when coordinates exist on both profiles)
            if (CompatibilityService.isValidCoordinate(currentProfile != null ? currentProfile.getLatitude() : null, currentProfile != null ? currentProfile.getLongitude() : null)
                    && CompatibilityService.isValidCoordinate(candidateProfile.getLatitude(), candidateProfile.getLongitude())) {
                double dist = CompatibilityService.calculateHaversineDistanceKm(
                        currentProfile.getLatitude(), currentProfile.getLongitude(),
                        candidateProfile.getLatitude(), candidateProfile.getLongitude());
                if (dist > maxDistKm) {
                    continue; // Exceeds user's configured maximum distance
                }
            }

            validCandidates.add(candidateProfile);
            validUserIds.add(candidateUser.getId());
        }

        // 4. Batch fetch photos to eliminate N+1 queries
        java.util.Map<Long, List<UserPhoto>> photosByUser = new java.util.HashMap<>();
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

            // Calculate organic 5-pillar compatibility
            CompatibilityService.CompatibilityResult result = compatibilityService.calculateCompatibility(currentProfile, candidateProfile);
            int organicScore = result.getScore();

            // Prominence boost: boosts influence ranking score only, NOT the organic compatibility score
            boolean isBoosted = profileBoostRepository.hasActiveBoost(candidateUser.getId(), now);
            double rankingScore = (double) organicScore + (isBoosted ? 15.0 : 0.0);

            DiscoveryProfileResponse item = new DiscoveryProfileResponse();
            item.setId(candidateUser.getId());
            item.setFullName(candidateUser.getFullName());
            item.setAge(candidateProfile.getAge());
            item.setGender(candidateProfile.getGender() != null ? candidateProfile.getGender().name() : null);
            item.setOccupation(candidateProfile.getOccupation());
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
            item.setCompatibilityScore(organicScore);
            item.setDiscoveryRankingScore(rankingScore);
            item.setDistanceKm(result.getDistanceKm());
            item.setWhyConnect(result.getWhyConnect());

            List<UserPhoto> candPhotos = photosByUser.getOrDefault(candidateUser.getId(), Collections.emptyList());
            candPhotos.sort(Comparator.comparingInt(UserPhoto::getDisplayOrder));

            String primaryUrl = candPhotos.stream()
                    .filter(p -> Boolean.TRUE.equals(p.getIsPrimary()) && !p.isPrivate())
                    .map(UserPhoto::getPhotoUrl)
                    .findFirst()
                    .orElse(candPhotos.isEmpty() ? candidateProfile.getPrimaryPhotoUrl() : candPhotos.get(0).getPhotoUrl());
            item.setPrimaryPhotoUrl(primaryUrl);

            // Only expose public and approved photos in discovery (Photo Shield)
            List<String> photoUrls = candPhotos.stream()
                    .filter(p -> !p.isPrivate() && p.isApproved())
                    .map(UserPhoto::getPhotoUrl)
                    .collect(Collectors.toList());
            if (photoUrls.isEmpty() && primaryUrl != null) {
                photoUrls.add(primaryUrl);
            }
            item.setPhotos(photoUrls);

            rankedCandidates.add(item);
        }

        // 5. Rank by discovery ranking score descending
        rankedCandidates.sort(Comparator.comparingDouble(DiscoveryProfileResponse::getDiscoveryRankingScore).reversed());

        return rankedCandidates;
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
                return true; // Candidate smokes, violating dealbreaker
            }
        }

        // 2. Heavy drinking dealbreaker
        if ((dealbreakersLower.contains("drinking") || dealbreakersLower.contains("no_drinking") || dealbreakersLower.contains("sober"))
                && candidate.getLifestyleDrinking() != null) {
            String drinking = candidate.getLifestyleDrinking().toUpperCase();
            if (drinking.contains("HEAVY") || drinking.contains("FREQUENTLY") || drinking.contains("DAILY")) {
                return true; // Candidate drinks heavily, violating dealbreaker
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
