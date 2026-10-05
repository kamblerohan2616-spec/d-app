package com.amoria.service;

import com.amoria.dto.response.ProfileVisitorResponse;
import com.amoria.dto.response.UserProfileResponse;
import com.amoria.entity.ProfileVisit;
import com.amoria.entity.User;
import com.amoria.entity.enums.UserStatus;
import com.amoria.repository.BlockRepository;
import com.amoria.repository.ProfileVisitRepository;
import com.amoria.repository.UserRepository;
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

    public ProfileVisitService(ProfileVisitRepository profileVisitRepository,
                               UserRepository userRepository,
                               BlockRepository blockRepository,
                               UserProfileService userProfileService) {
        this.profileVisitRepository = profileVisitRepository;
        this.userRepository = userRepository;
        this.blockRepository = blockRepository;
        this.userProfileService = userProfileService;
    }

    @Transactional
    public void recordVisit(Long visitorId, Long visitedUserId) {
        if (visitorId == null || visitedUserId == null || visitorId.equals(visitedUserId)) {
            return;
        }

        User visitor = userRepository.findById(visitorId).orElse(null);
        if (visitor == null || Boolean.TRUE.equals(visitor.isDeleted()) || visitor.getStatus() == UserStatus.BANNED) {
            return;
        }

        // Privacy check: Incognito members do not leave visitor traces
        if (Boolean.TRUE.equals(visitor.getIsIncognito())) {
            return;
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
        Page<ProfileVisit> visits = profileVisitRepository.findByVisitedUserIdOrderByVisitedAtDesc(userId, pageable);
        List<ProfileVisitorResponse> responses = new ArrayList<>();

        for (ProfileVisit pv : visits.getContent()) {
            try {
                if (blockRepository.isBlocked(userId, pv.getVisitorId()) || blockRepository.isBlocked(pv.getVisitorId(), userId)) {
                    continue;
                }
                UserProfileResponse profile = userProfileService.getProfile(userId, pv.getVisitorId());
                responses.add(new ProfileVisitorResponse(pv.getVisitorId(), profile, pv.getVisitedAt(), pv.getVisitCount()));
            } catch (Exception ignored) {
                // Member might have been deleted or unavailable
            }
        }

        return new PageImpl<>(responses, pageable, visits.getTotalElements());
    }
}