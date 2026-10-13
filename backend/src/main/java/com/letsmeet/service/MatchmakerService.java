package com.letsmeet.service;

import com.letsmeet.dto.request.MatchmakerCreateRequest;
import com.letsmeet.dto.request.MatchmakerRecommendRequest;
import com.letsmeet.dto.response.MatchmakerRecommendationResponse;
import com.letsmeet.dto.response.MatchmakerRequestResponse;
import com.letsmeet.entity.*;
import com.letsmeet.entity.enums.MatchmakerRecommendationStatus;
import com.letsmeet.entity.enums.MatchmakerRequestStatus;
import com.letsmeet.entity.enums.UserStatus;
import com.letsmeet.exception.BadRequestException;
import com.letsmeet.exception.ForbiddenException;
import com.letsmeet.exception.ResourceNotFoundException;
import com.letsmeet.repository.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class MatchmakerService {

    private final MatchmakerRequestRepository requestRepository;
    private final MatchmakerRecommendationRepository recommendationRepository;
    private final UserRepository userRepository;
    private final UserProfileRepository profileRepository;
    private final CompatibilityService compatibilityService;
    private final NotificationRepository notificationRepository;

    public MatchmakerService(MatchmakerRequestRepository requestRepository,
                             MatchmakerRecommendationRepository recommendationRepository,
                             UserRepository userRepository,
                             UserProfileRepository profileRepository,
                             CompatibilityService compatibilityService,
                             NotificationRepository notificationRepository) {
        this.requestRepository = requestRepository;
        this.recommendationRepository = recommendationRepository;
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.compatibilityService = compatibilityService;
        this.notificationRepository = notificationRepository;
    }

    @Transactional
    public MatchmakerRequestResponse requestAssistance(Long userId, MatchmakerCreateRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found"));

        MatchmakerRequest req = new MatchmakerRequest(user, request != null ? request.getPreferencesSummary() : null);
        if (request != null && request.getNotes() != null) {
            req.setNotes(request.getNotes());
        }
        MatchmakerRequest saved = requestRepository.save(req);
        return mapToRequestResponse(saved);
    }

    @Transactional(readOnly = true)
    public MatchmakerRequestResponse getMyRequest(Long userId) {
        return requestRepository.findTopByUserIdOrderByCreatedAtDesc(userId)
                .map(this::mapToRequestResponse)
                .orElse(null);
    }

    @Transactional(readOnly = true)
    public List<MatchmakerRecommendationResponse> getMyRecommendations(Long userId) {
        List<MatchmakerRecommendation> list = recommendationRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return list.stream().map(this::mapToPublicRecommendationResponse).collect(Collectors.toList());
    }

    @Transactional
    public MatchmakerRecommendationResponse respondToRecommendation(Long userId, Long recommendationId, String action) {
        MatchmakerRecommendation rec = recommendationRepository.findById(recommendationId)
                .orElseThrow(() -> new ResourceNotFoundException("Recommendation not found"));

        if (!rec.getUser().getId().equals(userId)) {
            throw new ForbiddenException("Unauthorized: You do not own this recommendation");
        }

        if ("ACCEPT".equalsIgnoreCase(action) || "ACCEPTED".equalsIgnoreCase(action)) {
            rec.setStatus(MatchmakerRecommendationStatus.ACCEPTED);
        } else if ("DECLINE".equalsIgnoreCase(action) || "DECLINED".equalsIgnoreCase(action)) {
            rec.setStatus(MatchmakerRecommendationStatus.DECLINED);
        } else {
            throw new BadRequestException("Invalid action: " + action);
        }

        MatchmakerRecommendation saved = recommendationRepository.save(rec);
        return mapToPublicRecommendationResponse(saved);
    }

    // Admin / Matchmaker Operations
    @Transactional(readOnly = true)
    public Page<MatchmakerRequestResponse> getAllRequests(Pageable pageable) {
        return requestRepository.findAll(pageable).map(this::mapToRequestResponse);
    }

    @Transactional
    public MatchmakerRequestResponse assignMatchmaker(Long requestId, Long matchmakerId) {
        MatchmakerRequest req = requestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found"));

        User matchmaker = userRepository.findById(matchmakerId)
                .orElseThrow(() -> new ResourceNotFoundException("Matchmaker account not found with id: " + matchmakerId));

        if (matchmaker.getStatus() != UserStatus.ACTIVE || Boolean.TRUE.equals(matchmaker.isDeleted())) {
            throw new BadRequestException("Target matchmaker account is not active.");
        }

        boolean isAuthorizedRole = matchmaker.getRoles().stream()
                .anyMatch(r -> "ROLE_ADMIN".equalsIgnoreCase(r.getName()) ||
                               "ROLE_SUPER_ADMIN".equalsIgnoreCase(r.getName()) ||
                               "ROLE_MATCHMAKER".equalsIgnoreCase(r.getName()) ||
                               "ROLE_STAFF".equalsIgnoreCase(r.getName()));
        if (!isAuthorizedRole) {
            throw new ForbiddenException("Target user does not possess matchmaker or staff privileges.");
        }

        req.setMatchmakerId(matchmakerId);
        req.setStatus(MatchmakerRequestStatus.ASSIGNED);
        return mapToRequestResponse(requestRepository.save(req));
    }

    @Transactional
    public MatchmakerRecommendationResponse recommendCandidate(Long matchmakerId, MatchmakerRecommendRequest req) {
        User user = userRepository.findById(req.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Target member not found"));
        User candidate = userRepository.findById(req.getCandidateId())
                .orElseThrow(() -> new ResourceNotFoundException("Candidate member not found"));

        UserProfile userProfile = profileRepository.findByUserId(user.getId()).orElse(null);
        UserProfile candProfile = profileRepository.findByUserId(candidate.getId()).orElse(null);

        Integer score = null;
        if (userProfile != null && candProfile != null) {
            score = compatibilityService.calculateCompatibility(userProfile, candProfile).getScore();
        }

        String reason = req.getReason() != null && !req.getReason().isBlank() 
                ? req.getReason() 
                : "Hand-selected by your dedicated matchmaker based on deep relationship compatibility.";

        MatchmakerRecommendation recommendation = new MatchmakerRecommendation(
                user, candidate, matchmakerId, score, reason, req.getMatchmakerNote(), req.getPrivateNote()
        );

        MatchmakerRecommendation saved = recommendationRepository.save(recommendation);

        Notification notif = new Notification();
        notif.setUser(user);
        notif.setType("MATCHMAKER_RECOMMENDATION");
        notif.setTitle("Curated Matchmaker Introduction");
        notif.setMessage("Your matchmaker has recommended a thoughtful introduction with " + candidate.getFullName());
        notif.setLink("/matchmaker");
        notif.setRead(false);
        notificationRepository.save(notif);

        return mapToPublicRecommendationResponse(saved);
    }

    private MatchmakerRequestResponse mapToRequestResponse(MatchmakerRequest req) {
        MatchmakerRequestResponse res = new MatchmakerRequestResponse();
        res.setId(req.getId());
        res.setUserId(req.getUser().getId());
        res.setUserName(req.getUser().getFullName());
        res.setMatchmakerId(req.getMatchmakerId());
        if (req.getMatchmakerId() != null) {
            userRepository.findById(req.getMatchmakerId()).ifPresent(mm -> res.setMatchmakerName(mm.getFullName()));
        }
        res.setStatus(req.getStatus().name());
        res.setPreferencesSummary(req.getPreferencesSummary());
        res.setNotes(req.getNotes());
        res.setCreatedAt(req.getCreatedAt());
        return res;
    }

    private MatchmakerRecommendationResponse mapToPublicRecommendationResponse(MatchmakerRecommendation rec) {
        MatchmakerRecommendationResponse res = new MatchmakerRecommendationResponse();
        res.setId(rec.getId());
        res.setUserId(rec.getUser().getId());
        res.setCandidateId(rec.getCandidate().getId());
        res.setCandidateName(rec.getCandidate().getFullName());
        res.setCompatibilityScore(rec.getCompatibilityScore());
        res.setReason(rec.getReason());
        res.setMatchmakerNote(rec.getMatchmakerNote()); // Public note is safe
        // PRIVATE NOTE IS NEVER MAPPED HERE - strictly isolates private internal notes
        res.setStatus(rec.getStatus().name());
        res.setCreatedAt(rec.getCreatedAt());

        UserProfile cp = profileRepository.findByUserId(rec.getCandidate().getId()).orElse(null);
        if (cp != null) {
            res.setCandidateCity(cp.getCity());
            res.setCandidateAge(cp.getAge());
            res.setCandidateOccupation(cp.getOccupation());
            res.setCandidatePhotoUrl(cp.getPrimaryPhotoUrl());
        }
        return res;
    }
}
