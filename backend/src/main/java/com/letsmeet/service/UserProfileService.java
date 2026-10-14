package com.letsmeet.service;

import com.letsmeet.dto.request.UpdatePreferenceRequest;
import com.letsmeet.dto.request.UpdateProfileRequest;
import com.letsmeet.dto.response.UserProfileResponse;
import com.letsmeet.entity.AuditLog;
import com.letsmeet.entity.User;
import com.letsmeet.entity.UserPhoto;
import com.letsmeet.entity.UserPreference;
import com.letsmeet.entity.UserProfile;
import com.letsmeet.entity.enums.*;
import com.letsmeet.exception.BadRequestException;
import com.letsmeet.exception.ForbiddenException;
import com.letsmeet.exception.ResourceNotFoundException;
import com.letsmeet.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.letsmeet.entity.Interest;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class UserProfileService {

    private final UserRepository userRepository;
    private final UserProfileRepository profileRepository;
    private final UserPreferenceRepository preferenceRepository;
    private final UserPhotoRepository photoRepository;
    private final MatchRepository matchRepository;
    private final BlockRepository blockRepository;
    private final FileStorageService fileStorageService;
    private final AuthService authService;
    private final MembershipEntitlementService entitlementService;
    private final PhotoAccessRequestRepository photoAccessRequestRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final AuditLogRepository auditLogRepository;
    private final DailyIntroductionRepository dailyIntroductionRepository;
    private final InterestRepository interestRepository;

    @Autowired
    public UserProfileService(UserRepository userRepository,
                              UserProfileRepository profileRepository,
                              UserPreferenceRepository preferenceRepository,
                              UserPhotoRepository photoRepository,
                              MatchRepository matchRepository,
                              BlockRepository blockRepository,
                              FileStorageService fileStorageService,
                              AuthService authService,
                              MembershipEntitlementService entitlementService,
                              PhotoAccessRequestRepository photoAccessRequestRepository,
                              RefreshTokenRepository refreshTokenRepository,
                              AuditLogRepository auditLogRepository,
                              DailyIntroductionRepository dailyIntroductionRepository,
                              @Autowired(required = false) InterestRepository interestRepository) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.preferenceRepository = preferenceRepository;
        this.photoRepository = photoRepository;
        this.matchRepository = matchRepository;
        this.blockRepository = blockRepository;
        this.fileStorageService = fileStorageService;
        this.authService = authService;
        this.entitlementService = entitlementService;
        this.photoAccessRequestRepository = photoAccessRequestRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.auditLogRepository = auditLogRepository;
        this.dailyIntroductionRepository = dailyIntroductionRepository;
        this.interestRepository = interestRepository;
    }

    public UserProfileService(UserRepository userRepository,
                              UserProfileRepository profileRepository,
                              UserPreferenceRepository preferenceRepository,
                              UserPhotoRepository photoRepository,
                              MatchRepository matchRepository,
                              BlockRepository blockRepository,
                              FileStorageService fileStorageService,
                              AuthService authService,
                              MembershipEntitlementService entitlementService) {
        this(userRepository, profileRepository, preferenceRepository, photoRepository,
             matchRepository, blockRepository, fileStorageService, authService,
             entitlementService, null, null, null, null, null);
    }

    public static class PhotoViewResult {
        private final Resource resource;
        private final boolean isPrivate;

        public PhotoViewResult(Resource resource, boolean isPrivate) {
            this.resource = resource;
            this.isPrivate = isPrivate;
        }

        public Resource getResource() { return resource; }
        public boolean isPrivate() { return isPrivate; }
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getProfile(Long viewerId, Long targetUserId) {
        // Enforce bidirectional block privacy
        if (viewerId != null && !viewerId.equals(targetUserId) && blockRepository != null && blockRepository.isBlocked(viewerId, targetUserId)) {
            throw new ResourceNotFoundException("Profile not available.");
        }

        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + targetUserId));

        // Unrelated users cannot inspect suspended or banned dossiers
        if (viewerId != null && !viewerId.equals(targetUserId)
                && (user.getStatus() == UserStatus.BANNED || user.getStatus() == UserStatus.SUSPENDED)) {
            throw new ResourceNotFoundException("Profile not available.");
        }

        UserProfile profile = profileRepository.findByUserId(targetUserId).orElse(null);
        UserPreference preference = preferenceRepository.findByUserId(targetUserId).orElse(null);

        UserProfileResponse res = authService.mapToUserProfileResponse(user, profile, preference);

        boolean isOwner = viewerId != null && viewerId.equals(targetUserId);
        boolean isMatched = viewerId != null && matchRepository.findActiveMatchBetweenUsers(viewerId, targetUserId).isPresent();

        // Enforce Privacy & Visibility Center controls for non-owner viewers
        if (!isOwner) {
            if (Boolean.TRUE.equals(user.getIsIncognito()) && !isMatched) {
                throw new ResourceNotFoundException("Profile is currently private.");
            }

            if (preference != null) {
                if (preference.getProfileVisibility() == ProfileVisibility.HIDDEN) {
                    throw new ResourceNotFoundException("Profile is currently hidden.");
                }
                if (preference.getProfileVisibility() == ProfileVisibility.MATCHES_ONLY && !isMatched) {
                    throw new ResourceNotFoundException("Profile is visible only to mutual matches.");
                }

                if (Boolean.TRUE.equals(preference.getHideAge())) {
                    res.setAge(0);
                }
                if (Boolean.TRUE.equals(preference.getHideProfession())) {
                    res.setProfession(null);
                    res.setOccupation(null);
                    res.setCompany(null);
                }
            }

            // Sensitive Second-Chance & Family Details Privacy Control
            if (profile != null) {
                if (profile.getFamilyChildrenPrivacy() == SectionPrivacy.PRIVATE ||
                    (profile.getFamilyChildrenPrivacy() == SectionPrivacy.MATCHES_ONLY && !isMatched)) {
                    res.setChildrenStatus(null);
                    res.setChildrenCount(null);
                    res.setChildrenLivingArrangement(null);
                    res.setCustodyArrangement(null);
                    res.setCoparentingStatus(null);
                    res.setBlendedFamilyReadiness(null);
                    res.setFamilyAcceptance(null);
                }

                if (profile.getRemarriagePrivacy() == SectionPrivacy.PRIVATE ||
                    (profile.getRemarriagePrivacy() == SectionPrivacy.MATCHES_ONLY && !isMatched)) {
                    res.setMaritalStatus(null);
                    res.setRemarriageTimeline(null);
                    res.setPreviousRelationshipBoundaries(null);
                    res.setNonNegotiables(null);
                }
            }

            // Data Privacy: Never expose private email, exact DOB, or private partner preferences to other users
            res.setEmail(null);
            res.setDateOfBirth(null);
            res.setPreferences(null);
        }

        // Photo Shield filtering: if viewer is NOT the owner and NOT an active mutual match, remove private photos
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
        }

        if (request.getPhotoShieldEnabled() != null) {
            if (Boolean.TRUE.equals(request.getPhotoShieldEnabled())) {
                if (entitlementService != null && !entitlementService.hasPhotoShield(userId)) {
                    // Gracefully prevent enabling without crashing profile edit for non-entitled members
                    user.setPhotoShieldEnabled(false);
                } else {
                    user.setPhotoShieldEnabled(true);
                }
            } else {
                user.setPhotoShieldEnabled(false);
            }
        }
        if (request.getIsIncognito() != null) {
            user.setIsIncognito(request.getIsIncognito());
        }
        userRepository.save(user);

        UserProfile profile = profileRepository.findByUserId(userId)
                .orElseGet(() -> profileRepository.save(new UserProfile(user)));

        if (request.getFirstName() != null && !request.getFirstName().trim().isEmpty()) {
            profile.setFirstName(request.getFirstName().trim());
        }
        if (request.getLastName() != null && !request.getLastName().trim().isEmpty()) {
            profile.setLastName(request.getLastName().trim());
        }
        if (profile.getFirstName() != null && !profile.getFirstName().trim().isEmpty()) {
            String combinedName = (profile.getFirstName() + " " + (profile.getLastName() != null ? profile.getLastName() : "")).trim();
            user.setFullName(combinedName);
            userRepository.save(user);
        }

        if (request.getBio() != null) profile.setBio(request.getBio());
        if (request.getAboutMe() != null) profile.setAboutMe(request.getAboutMe());
        if (request.getBioHeadline() != null) profile.setBioHeadline(request.getBioHeadline());
        if (request.getCity() != null) profile.setCity(request.getCity());
        if (request.getState() != null) profile.setState(request.getState());
        if (request.getCountry() != null) profile.setCountry(request.getCountry());
        if (request.getOccupation() != null) profile.setOccupation(request.getOccupation());
        if (request.getProfession() != null) profile.setProfession(request.getProfession());
        if (request.getCompany() != null) profile.setCompany(request.getCompany());
        if (request.getEducation() != null) profile.setEducation(request.getEducation());
        if (request.getEducationLevel() != null) profile.setEducationLevel(request.getEducationLevel());
        if (request.getUniversity() != null) profile.setUniversity(request.getUniversity());
        if (request.getHeightCm() != null) profile.setHeightCm(request.getHeightCm());
        if (request.getCoreValues() != null) profile.setCoreValues(request.getCoreValues());
        if (request.getFamilyPlans() != null) profile.setFamilyPlans(request.getFamilyPlans());
        if (request.getLifestyle() != null) profile.setLifestyle(request.getLifestyle());
        if (request.getLifestyleSmoking() != null) profile.setLifestyleSmoking(request.getLifestyleSmoking());
        if (request.getLifestyleDrinking() != null) profile.setLifestyleDrinking(request.getLifestyleDrinking());
        if (request.getLifestyleExercise() != null) profile.setLifestyleExercise(request.getLifestyleExercise());
        if (request.getInterests() != null) {
            profile.setInterests(request.getInterests());
            if (interestRepository != null) {
                String[] parts = request.getInterests().split(",");
                Set<Interest> userInterests = new HashSet<>();
                for (String part : parts) {
                    String clean = part.trim();
                    if (!clean.isEmpty()) {
                        Interest interest = interestRepository.findByName(clean)
                                .orElseGet(() -> interestRepository.save(new Interest(clean, "GENERAL")));
                        userInterests.add(interest);
                    }
                }
                user.setInterests(userInterests);
                userRepository.save(user);
            }
        }
        if (request.getPrimaryPhotoUrl() != null) profile.setPrimaryPhotoUrl(request.getPrimaryPhotoUrl());

        if (request.getDateOfBirth() != null) {
            LocalDate dob = request.getDateOfBirth();
            LocalDate today = LocalDate.now();
            if (dob.isAfter(today)) {
                throw new BadRequestException("Date of birth cannot be in the future.");
            }
            int calculatedAge = java.time.Period.between(dob, today).getYears();
            if (calculatedAge < 18) {
                throw new BadRequestException("You must be at least 18 years old to use Let's Meet.");
            }
            profile.setDateOfBirth(dob);
        }
        if (request.getGender() != null) {
            profile.setGender(request.getGender());
        }
        if (request.getRelationshipIntention() != null) {
            profile.setRelationshipIntention(request.getRelationshipIntention());
        }

        // Second-Chance / Remarriage Profile Updates
        if (request.getMaritalStatus() != null) profile.setMaritalStatus(request.getMaritalStatus());
        if (request.getChildrenStatus() != null) profile.setChildrenStatus(request.getChildrenStatus());
        if (request.getChildrenCount() != null) profile.setChildrenCount(request.getChildrenCount());
        if (request.getChildrenLivingArrangement() != null) profile.setChildrenLivingArrangement(request.getChildrenLivingArrangement());
        if (request.getCustodyArrangement() != null) profile.setCustodyArrangement(request.getCustodyArrangement());
        if (request.getCoparentingStatus() != null) profile.setCoparentingStatus(request.getCoparentingStatus());
        if (request.getFutureChildrenPreference() != null) profile.setFutureChildrenPreference(request.getFutureChildrenPreference());
        if (request.getRemarriageTimeline() != null) profile.setRemarriageTimeline(request.getRemarriageTimeline());
        if (request.getBlendedFamilyReadiness() != null) profile.setBlendedFamilyReadiness(request.getBlendedFamilyReadiness());
        if (request.getFamilyAcceptance() != null) profile.setFamilyAcceptance(request.getFamilyAcceptance());
        if (request.getPreviousRelationshipBoundaries() != null) profile.setPreviousRelationshipBoundaries(request.getPreviousRelationshipBoundaries());
        if (request.getNonNegotiables() != null) profile.setNonNegotiables(request.getNonNegotiables());
        if (request.getReligion() != null) profile.setReligion(request.getReligion());
        if (request.getCommunity() != null) profile.setCommunity(request.getCommunity());
        if (request.getMotherTongue() != null) profile.setMotherTongue(request.getMotherTongue());
        if (request.getFamilyChildrenPrivacy() != null) profile.setFamilyChildrenPrivacy(request.getFamilyChildrenPrivacy());
        if (request.getRemarriagePrivacy() != null) profile.setRemarriagePrivacy(request.getRemarriagePrivacy());

        profile.setProfileCompletionPercentage(calculateCompletion(profile, user));
        UserProfile savedProfile = profileRepository.save(profile);
        if (dailyIntroductionRepository != null) {
            dailyIntroductionRepository.deleteByUserId(userId);
        }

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
        if (request.getVerifiedOnly() != null) preference.setVerifiedOnly(request.getVerifiedOnly());

        // Advanced Filter Preferences
        if (request.getPreferredMaritalStatus() != null) preference.setPreferredMaritalStatus(request.getPreferredMaritalStatus());
        if (request.getPreferredChildrenStatus() != null) preference.setPreferredChildrenStatus(request.getPreferredChildrenStatus());
        if (request.getPreferredWantsChildren() != null) preference.setPreferredWantsChildren(request.getPreferredWantsChildren());
        if (request.getPreferredRemarriageTimeline() != null) preference.setPreferredRemarriageTimeline(request.getPreferredRemarriageTimeline());
        if (request.getPreferredReligion() != null) preference.setPreferredReligion(request.getPreferredReligion());
        if (request.getPreferredCommunity() != null) preference.setPreferredCommunity(request.getPreferredCommunity());
        if (request.getPreferredMotherTongue() != null) preference.setPreferredMotherTongue(request.getPreferredMotherTongue());

        // Privacy & Visibility Center Settings
        if (request.getProfileVisibility() != null) preference.setProfileVisibility(request.getProfileVisibility());
        if (request.getHideOnlineStatus() != null) preference.setHideOnlineStatus(request.getHideOnlineStatus());
        if (request.getHideLastActive() != null) preference.setHideLastActive(request.getHideLastActive());
        if (request.getHideDistance() != null) preference.setHideDistance(request.getHideDistance());
        if (request.getHideAge() != null) preference.setHideAge(request.getHideAge());
        if (request.getHideProfession() != null) preference.setHideProfession(request.getHideProfession());
        if (request.getMessagePermission() != null) preference.setMessagePermission(request.getMessagePermission());
        if (request.getReadReceiptsEnabled() != null) preference.setReadReceiptsEnabled(request.getReadReceiptsEnabled());
        if (request.getTypingIndicatorsEnabled() != null) preference.setTypingIndicatorsEnabled(request.getTypingIndicatorsEnabled());
        if (request.getVisitorTrackingEnabled() != null) preference.setVisitorTrackingEnabled(request.getVisitorTrackingEnabled());

        if (request.getPreferredGender() != null && !request.getPreferredGender().isBlank()) {
            try {
                preference.setPreferredGender(Gender.valueOf(request.getPreferredGender().toUpperCase()));
            } catch (IllegalArgumentException e) {
                throw new BadRequestException("Invalid preferred gender: " + request.getPreferredGender());
            }
        }

        if (request.getRelationshipIntention() != null && !request.getRelationshipIntention().isBlank()) {
            try {
                preference.setRelationshipIntention(RelationshipIntention.valueOf(request.getRelationshipIntention().toUpperCase()));
            } catch (IllegalArgumentException e) {
                throw new BadRequestException("Invalid relationship intention: " + request.getRelationshipIntention());
            }
        }

        UserPreference savedPreference = preferenceRepository.save(preference);
        if (dailyIntroductionRepository != null) {
            dailyIntroductionRepository.deleteByUserId(userId);
        }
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

        if (photo.getPhotoUrl() != null) {
            String url = photo.getPhotoUrl();
            if (url.contains("/photos/view/") || url.contains("/uploads/")) {
                String fileName = url.substring(url.lastIndexOf("/") + 1);
                fileStorageService.deletePhoto(fileName);
            }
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
    public PhotoViewResult getPhotoForViewing(Long callerUserId, String fileName) {
        UserPhoto photo = photoRepository.findByFileName(fileName)
                .orElseThrow(() -> new ResourceNotFoundException("Photo not found: " + fileName));

        boolean isPrivate = photo.isPrivate();

        if (isPrivate) {
            if (callerUserId == null) {
                throw new ForbiddenException("Authentication required to view this private photo");
            }
            Long ownerId = photo.getUser() != null ? photo.getUser().getId() : null;
            if (ownerId == null) {
                throw new ResourceNotFoundException("Photo owner not found.");
            }

            if (blockRepository != null && blockRepository.isBlocked(callerUserId, ownerId)) {
                throw new ForbiddenException("Photo is unavailable.");
            }

            boolean isOwner = ownerId.equals(callerUserId);
            boolean isMatched = matchRepository.findActiveMatchBetweenUsers(callerUserId, ownerId).isPresent();
            boolean hasRequestedAccess = photoAccessRequestRepository != null &&
                    photoAccessRequestRepository.existsByRequesterIdAndOwnerIdAndStatus(callerUserId, ownerId, "APPROVED");

            if (!isOwner && !isMatched && !hasRequestedAccess) {
                throw new ForbiddenException("Private Photo Shield Active: Only approved mutual matches or approved access requests may view this photo.");
            }
        }

        Resource resource = fileStorageService.loadPhotoAsResource(fileName);
        return new PhotoViewResult(resource, isPrivate);
    }

    @Transactional(readOnly = true)
    public Resource getPhotoResourceForViewing(Long callerUserId, String fileName) {
        return getPhotoForViewing(callerUserId, fileName).getResource();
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

    @Transactional
    public void deleteAccount(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found"));

        user.setIsDeleted(true);
        user.setDeletedAt(java.time.LocalDateTime.now());
        user.setStatus(UserStatus.DELETED);
        user.setEmail("deleted_" + user.getId() + "_" + java.util.UUID.randomUUID().toString().substring(0, 8) + "@letsmeet.deleted");
        user.setPhoneNumber(null);
        user.setPasswordHash("DELETED_ACCOUNT_" + java.util.UUID.randomUUID());

        UserProfile profile = user.getProfile();
        if (profile != null) {
            profile.setFirstName("Deleted");
            profile.setLastName("Member");
            profile.setBio("This account has been deleted.");
            profile.setOccupation(null);
            profile.setAboutMe(null);
            profileRepository.save(profile);
        }

        if (refreshTokenRepository != null) {
            refreshTokenRepository.deleteByUserId(userId);
        }

        userRepository.save(user);

        if (auditLogRepository != null) {
            AuditLog log = new AuditLog(userId, "ACCOUNT_DELETED", "User", userId,
                    "Member self-initiated account deletion and data anonymization", "127.0.0.1");
            auditLogRepository.save(log);
        }
    }
}
