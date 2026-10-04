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

        // 3. Query candidate profiles
        List<UserProfile> allCandidates = profileRepository.findAll();
        List<DiscoveryProfileResponse> rankedCandidates = new ArrayList<>();
        Instant now = Instant.now();

        for (UserProfile candidateProfile : allCandidates) {
            User candidateUser = candidateProfile.getUser();
            if (candidateUser == null || excludedIds.contains(candidateUser.getId())) {
                continue;
            }

            // Exclude banned or suspended users strictly
            if (candidateUser.getStatus() == UserStatus.BANNED || candidateUser.getStatus() == UserStatus.SUSPENDED) {
                continue;
            }

            // Must be ACTIVE or PENDING_VERIFICATION
            if (candidateUser.getStatus() != UserStatus.ACTIVE && candidateUser.getStatus() != UserStatus.PENDING_VERIFICATION) {
                continue;
            }

            // Gender filter
            if (targetGender != null && targetGender != Gender.OTHER && candidateProfile.getGender() != targetGender) {
                continue;
            }

            // Age filter
            Integer age = candidateProfile.getAge();
            if (age != null && (age < filterMinAge || age > filterMaxAge)) {
                continue;
            }

            // 4. Calculate real 5-pillar compatibility
            CompatibilityService.CompatibilityResult result = compatibilityService.calculateCompatibility(currentProfile, candidateProfile);

            // Active boost consideration: Boosted profiles get +5 prominence score bonus without destroying organic compatibility
            boolean isBoosted = profileBoostRepository.hasActiveBoost(candidateUser.getId(), now);
            int finalScore = result.getScore();
            if (isBoosted) {
                finalScore = Math.min(100, finalScore + 5);
            }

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
            List<UserPhoto> candPhotos = photoRepository.findByUserIdOrderByDisplayOrderAsc(candidateUser.getId());
            String primaryUrl = candPhotos.stream()
                    .filter(p -> Boolean.TRUE.equals(p.getIsPrimary()) && !p.isPrivate())
                    .map(UserPhoto::getPhotoUrl)
                    .findFirst()
                    .orElse(candPhotos.isEmpty() ? candidateProfile.getPrimaryPhotoUrl() : candPhotos.get(0).getPhotoUrl());
            item.setPrimaryPhotoUrl(primaryUrl);
            item.setVerified(candidateUser.isVerified());
            item.setCompatibilityScore(finalScore);
            item.setWhyConnect(result.getWhyConnect());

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

        // 5. Rank by compatibility score descending
        rankedCandidates.sort(Comparator.comparingInt(DiscoveryProfileResponse::getCompatibilityScore).reversed());

        return rankedCandidates;
    }
}
