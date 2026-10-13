package com.letsmeet.service;

import com.letsmeet.dto.response.ProfileVisitorResponse;
import com.letsmeet.dto.response.UserProfileResponse;
import com.letsmeet.entity.ProfileVisit;
import com.letsmeet.entity.User;
import com.letsmeet.entity.UserPreference;
import com.letsmeet.entity.enums.UserStatus;
import com.letsmeet.exception.ForbiddenException;
import com.letsmeet.exception.ResourceNotFoundException;
import com.letsmeet.repository.BlockRepository;
import com.letsmeet.repository.ProfileVisitRepository;
import com.letsmeet.repository.UserPreferenceRepository;
import com.letsmeet.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class ProfileVisitService {

    private final ProfileVisitRepository profileVisitRepository;
    private final UserRepository userRepository;
    private final BlockRepository blockRepository;
    private final UserProfileService userProfileService;
    private final UserPreferenceRepository preferenceRepository;

    @Autowired
    public ProfileVisitService(ProfileVisitRepository profileVisitRepository,
                               UserRepository userRepository,
                               BlockRepository blockRepository,
                               UserProfileService userProfileService,
                               UserPreferenceRepository preferenceRepository) {
        this.profileVisitRepository = profileVisitRepository;
        this.userRepository = userRepository;
        this.blockRepository = blockRepository;
        this.userProfileService = userProfileService;
        this.preferenceRepository = preferenceRepository;
    }

    public ProfileVisitService(ProfileVisitRepository profileVisitRepository,
                               UserRepository userRepository,
                               BlockRepository blockRepository,
                               UserProfileService userProfileService) {
        this(profileVisitRepository, userRepository, blockRepository, userProfileService, null);
    }

    @Transactional
    public void recordVisit(Long visitorId, Long visitedUserId) {
        if (visitorId == null || visitedUserId == null || visitorId.equals(visitedUserId)) {
            return;
        }

        User visitor = userRepository.findById(visitorId).orElse(null);
        if (visitor == null || Boolean.TRUE.equals(visitor.isDeleted()) ||
                visitor.getStatus() == UserStatus.BANNED || visitor.getStatus() == UserStatus.SUSPENDED) {
            return;
        }

        User visitedUser = userRepository.findById(visitedUserId).orElse(null);
        if (visitedUser == null || Boolean.TRUE.equals(visitedUser.isDeleted()) ||
                visitedUser.getStatus() == UserStatus.BANNED || visitedUser.getStatus() == UserStatus.SUSPENDED) {
            return;
        }

        // Privacy check: Incognito members do not leave visitor traces.
        // A member who disabled visitor tracking also must not appear in visitor history.
        if (Boolean.TRUE.equals(visitor.getIsIncognito())) {
            return;
        }
        if (preferenceRepository != null) {
            UserPreference visitedPreference = preferenceRepository.findByUserId(visitedUserId).orElse(null);
            if (visitedPreference != null && Boolean.FALSE.equals(visitedPreference.getVisitorTrackingEnabled())) {
                return;
            }
        }

        // Safety check: Blocked relations do not record visits
        if (blockRepository.isBlocked(visitorId, visitedUserId) || blockRepository.isBlocked(visitedUserId, visitorId)) {
            return;
        }

        Optional<ProfileVisit> existingOpt = profileVisitRepository.findByVisitorIdAndVisitedUserId(visitorId, visitedUserId);
        if (existingOpt.isPresent()) {
            ProfileVisit visit = existingOpt.get();
            visit.setVisitCount(visit.getVisitCount() + 1);
            visit.setVisitedAt(LocalDateTime.now());
            profileVisitRepository.save(visit);
        } else {
            ProfileVisit visit = new ProfileVisit(visitorId, visitedUserId);
            profileVisitRepository.save(visit);
        }
    }

    @Transactional(readOnly = true)
    public Page<ProfileVisitorResponse> getVisitors(Long userId, Pageable pageable) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found"));

        if (Boolean.TRUE.equals(user.isDeleted()) || user.getStatus() == UserStatus.BANNED || user.getStatus() == UserStatus.SUSPENDED) {
            throw new ForbiddenException("Account is not active.");
        }

        Page<ProfileVisit> visits = profileVisitRepository.findByVisitedUserIdOrderByVisitedAtDesc(userId, pageable);
        List<ProfileVisitorResponse> responses = new ArrayList<>();

        for (ProfileVisit pv : visits.getContent()) {
            try {
                Long visitorId = pv.getVisitorId();
                User visitor = userRepository.findById(visitorId).orElse(null);
                if (visitor == null || Boolean.TRUE.equals(visitor.isDeleted()) ||
                        visitor.getStatus() == UserStatus.BANNED || visitor.getStatus() == UserStatus.SUSPENDED) {
                    continue;
                }

                if (blockRepository.isBlocked(userId, visitorId) || blockRepository.isBlocked(visitorId, userId)) {
                    continue;
                }

                UserProfileResponse profile = userProfileService.getProfile(userId, visitorId);
                responses.add(new ProfileVisitorResponse(visitorId, profile, pv.getVisitedAt(), pv.getVisitCount()));
            } catch (Exception ignored) {
                // Member might have been deleted or unavailable
            }
        }

        return new PageImpl<>(responses, pageable, visits.getTotalElements());
    }
}