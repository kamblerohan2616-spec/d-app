package com.amoria.service;

import com.amoria.dto.request.UpdatePreferenceRequest;
import com.amoria.dto.request.UpdateProfileRequest;
import com.amoria.dto.response.UserProfileResponse;
import com.amoria.entity.User;
import com.amoria.entity.UserPhoto;
import com.amoria.entity.UserPreference;
import com.amoria.entity.UserProfile;
import com.amoria.entity.enums.Gender;
import com.amoria.entity.enums.RelationshipIntention;
import com.amoria.exception.ForbiddenException;
import com.amoria.exception.ResourceNotFoundException;
import com.amoria.repository.MatchRepository;
import com.amoria.repository.UserPhotoRepository;
import com.amoria.repository.UserPreferenceRepository;
import com.amoria.repository.UserProfileRepository;
import com.amoria.repository.UserRepository;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Optional;

@Service
public class UserProfileService {

    private final UserRepository userRepository;
    private final UserProfileRepository profileRepository;
    private final UserPreferenceRepository preferenceRepository;
    private final UserPhotoRepository photoRepository;
    private final MatchRepository matchRepository;
    private final FileStorageService fileStorageService;
    private final AuthService authService;

    public UserProfileService(UserRepository userRepository,
                              UserProfileRepository profileRepository,
                              UserPreferenceRepository preferenceRepository,
                              UserPhotoRepository photoRepository,
                              MatchRepository matchRepository,
                              FileStorageService fileStorageService,
                              AuthService authService) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.preferenceRepository = preferenceRepository;
        this.photoRepository = photoRepository;
        this.matchRepository = matchRepository;
        this.fileStorageService = fileStorageService;
        this.authService = authService;
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getProfile(Long viewerId, Long targetUserId) {
        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + targetUserId));
        UserProfile profile = profileRepository.findByUserId(targetUserId).orElse(null);
        UserPreference preference = preferenceRepository.findByUserId(targetUserId).orElse(null);

        UserProfileResponse res = authService.mapToUserProfileResponse(user, profile, preference);

        // Photo Shield filtering: if viewer is NOT the owner and NOT an active mutual match, remove private photos
        boolean isOwner = viewerId != null && viewerId.equals(targetUserId);
        boolean isMatched = viewerId != null && matchRepository.findActiveMatchBetweenUsers(viewerId, targetUserId).isPresent();

        if (!isOwner && !isMatched && res.getPhotos() != null) {
            res.setPhotos(res.getPhotos().stream().filter(p -> !p.isPrivate()).toList());
        }

        return res;
    }

    @Transactional
    public UserProfileResponse updateProfile(Long userId, UpdateProfileRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (request.getFullName() != null && !request.getFullName().trim().isEmpty()) {
            user.setFullName(request.getFullName().trim());
            userRepository.save(user);
        }

        UserProfile profile = profileRepository.findByUserId(userId)
                .orElseGet(() -> profileRepository.save(new UserProfile(user)));

        if (request.getBio() != null) profile.setBio(request.getBio());
        if (request.getCity() != null) profile.setCity(request.getCity());
        if (request.getState() != null) profile.setState(request.getState());
        if (request.getCountry() != null) profile.setCountry(request.getCountry());
        if (request.getOccupation() != null) profile.setOccupation(request.getOccupation());
        if (request.getEducation() != null) profile.setEducation(request.getEducation());
        if (request.getCoreValues() != null) profile.setCoreValues(request.getCoreValues());
        if (request.getFamilyPlans() != null) profile.setFamilyPlans(request.getFamilyPlans());
        if (request.getLifestyle() != null) profile.setLifestyle(request.getLifestyle());
        if (request.getInterests() != null) profile.setInterests(request.getInterests());
        if (request.getPrimaryPhotoUrl() != null) profile.setPrimaryPhotoUrl(request.getPrimaryPhotoUrl());

        if (request.getGender() != null) {
            profile.setGender(request.getGender());
        }
        if (request.getRelationshipIntention() != null) {
            profile.setRelationshipIntention(request.getRelationshipIntention());
        }

        profile.setProfileCompletionPercentage(calculateCompletion(profile, user));
        UserProfile savedProfile = profileRepository.save(profile);

        UserPreference preference = preferenceRepository.findByUserId(userId).orElse(null);
        return authService.mapToUserProfileResponse(user, savedProfile, preference);
    }

    @Transactional
    public UserProfileResponse updatePreferences(Long userId, UpdatePreferenceRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        UserPreference preference = preferenceRepository.findByUserId(userId)
                .orElseGet(() -> preferenceRepository.save(new UserPreference(user)));

        if (request.getPreferredMinAge() != null) preference.setPreferredMinAge(request.getPreferredMinAge());
        if (request.getPreferredMaxAge() != null) preference.setPreferredMaxAge(request.getPreferredMaxAge());
        if (request.getMaxDistanceKm() != null) preference.setMaxDistanceKm(request.getMaxDistanceKm());
        if (request.getPreferredValues() != null) preference.setPreferredValues(request.getPreferredValues());
        if (request.getPreferredFamilyPlans() != null) preference.setPreferredFamilyPlans(request.getPreferredFamilyPlans());
        if (request.getDealbreakers() != null) preference.setDealbreakers(request.getDealbreakers());

        if (request.getPreferredGender() != null) {
            try {
                preference.setPreferredGender(Gender.valueOf(request.getPreferredGender().toUpperCase()));
            } catch (Exception ignored) {}
        }

        if (request.getRelationshipIntention() != null) {
            try {
                preference.setRelationshipIntention(RelationshipIntention.valueOf(request.getRelationshipIntention().toUpperCase()));
            } catch (Exception ignored) {}
        }

        UserPreference savedPreference = preferenceRepository.save(preference);
        UserProfile profile = profileRepository.findByUserId(userId).orElse(null);

        return authService.mapToUserProfileResponse(user, profile, savedPreference);
    }

    @Transactional
    public UserPhoto uploadPhoto(Long userId, MultipartFile file, boolean isPrimary, boolean isPrivate) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        UserProfile profile = profileRepository.findByUserId(userId)
                .orElseGet(() -> profileRepository.save(new UserProfile(user)));

        String storedFileName = fileStorageService.storePhoto(file);
        String photoUrl = "/api/profile/photos/view/" + storedFileName;

        if (isPrimary) {
            photoRepository.unsetPrimaryForProfile(profile.getId());
            profile.setPrimaryPhotoUrl(photoUrl);
            profileRepository.save(profile);
        }

        int currentCount = photoRepository.countByProfileId(profile.getId());
        UserPhoto photo = new UserPhoto(profile, photoUrl, isPrimary, isPrivate, currentCount + 1);
        photo.setApproved(true);
        return photoRepository.save(photo);
    }

    @Transactional
    public UserPhoto addPhotoUrl(Long userId, String photoUrl, boolean isPrimary, boolean isPrivate) {
        UserProfile profile = profileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found"));

        if (isPrimary) {
            photoRepository.unsetPrimaryForProfile(profile.getId());
            profile.setPrimaryPhotoUrl(photoUrl);
            profileRepository.save(profile);
        }

        int currentCount = photoRepository.countByProfileId(profile.getId());
        UserPhoto photo = new UserPhoto(profile, photoUrl, isPrimary, isPrivate, currentCount + 1);
        photo.setApproved(true);
        return photoRepository.save(photo);
    }

    @Transactional
    public void deletePhoto(Long userId, Long photoId) {
        UserPhoto photo = photoRepository.findById(photoId)
                .orElseThrow(() -> new ResourceNotFoundException("Photo not found with id: " + photoId));

        if (photo.getUser() == null || !photo.getUser().getId().equals(userId)) {
            throw new ForbiddenException("Unauthorized IDOR attempt: You do not own this photo.");
        }

        // Delete from filesystem if stored locally
        if (photo.getPhotoUrl() != null && photo.getPhotoUrl().contains("/photos/view/")) {
            String fileName = photo.getPhotoUrl().substring(photo.getPhotoUrl().lastIndexOf("/") + 1);
            fileStorageService.deletePhoto(fileName);
        }

        photoRepository.delete(photo);
    }

    @Transactional
    public void setPrimaryPhoto(Long userId, Long photoId) {
        UserPhoto photo = photoRepository.findById(photoId)
                .orElseThrow(() -> new ResourceNotFoundException("Photo not found with id: " + photoId));

        if (photo.getUser() == null || !photo.getUser().getId().equals(userId)) {
            throw new ForbiddenException("Unauthorized IDOR attempt: You do not own this photo.");
        }

        List<UserPhoto> allUserPhotos = photoRepository.findByUserId(userId);
        for (UserPhoto p : allUserPhotos) {
            p.setIsPrimary(p.getId().equals(photoId));
            photoRepository.save(p);
        }

        UserProfile profile = profileRepository.findByUserId(userId).orElse(null);
        if (profile != null) {
            profile.setPrimaryPhotoUrl(photo.getPhotoUrl());
            profileRepository.save(profile);
        }
    }

    @Transactional(readOnly = true)
    public Resource getPhotoResourceForViewing(Long callerUserId, String fileName) {
        Optional<UserPhoto> photoOpt = photoRepository.findByFileName(fileName);

        if (photoOpt.isPresent()) {
            UserPhoto photo = photoOpt.get();
            if (photo.isPrivate()) {
                if (callerUserId == null) {
                    throw new ForbiddenException("Authentication required to view this private photo");
                }
                boolean isOwner = photo.getUser() != null && photo.getUser().getId().equals(callerUserId);
                boolean isMatched = photo.getUser() != null && matchRepository.findActiveMatchBetweenUsers(callerUserId, photo.getUser().getId()).isPresent();

                if (!isOwner && !isMatched) {
                    throw new ForbiddenException("Private Photo Shield Active: Only approved mutual matches may view this photo.");
                }
            }
        }

        return fileStorageService.loadPhotoAsResource(fileName);
    }

    private int calculateCompletion(UserProfile profile, User user) {
        int score = 0;
        if (user.getFullName() != null && !user.getFullName().isEmpty()) score += 10;
        if (profile.getDateOfBirth() != null) score += 10;
        if (profile.getGender() != null) score += 10;
        if (profile.getBio() != null && profile.getBio().length() > 20) score += 15;
        if (profile.getOccupation() != null) score += 10;
        if (profile.getCity() != null) score += 10;
        if (profile.getRelationshipIntention() != null) score += 15;
        if (profile.getCoreValues() != null) score += 10;
        if (profile.getPrimaryPhotoUrl() != null) score += 10;
        return Math.min(100, score);
    }
}
