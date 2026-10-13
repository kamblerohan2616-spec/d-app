package com.letsmeet.service;

import com.letsmeet.dto.request.MatchmakerRecommendRequest;
import com.letsmeet.dto.response.MatchmakerRecommendationResponse;
import com.letsmeet.dto.response.MatchmakerRequestResponse;
import com.letsmeet.entity.MatchmakerRecommendation;
import com.letsmeet.entity.MatchmakerRequest;
import com.letsmeet.entity.Role;
import com.letsmeet.entity.User;
import com.letsmeet.entity.UserProfile;
import com.letsmeet.entity.enums.MatchmakerRequestStatus;
import com.letsmeet.entity.enums.UserStatus;
import com.letsmeet.exception.BadRequestException;
import com.letsmeet.exception.ForbiddenException;
import com.letsmeet.exception.ResourceNotFoundException;
import com.letsmeet.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.Collections;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class MatchmakerServiceTest {

    private MatchmakerRequestRepository requestRepository;
    private MatchmakerRecommendationRepository recommendationRepository;
    private UserRepository userRepository;
    private UserProfileRepository profileRepository;
    private CompatibilityService compatibilityService;
    private NotificationRepository notificationRepository;
    private MatchmakerService matchmakerService;

    @BeforeEach
    void setUp() {
        requestRepository = mock(MatchmakerRequestRepository.class);
        recommendationRepository = mock(MatchmakerRecommendationRepository.class);
        userRepository = mock(UserRepository.class);
        profileRepository = mock(UserProfileRepository.class);
        compatibilityService = mock(CompatibilityService.class);
        notificationRepository = mock(NotificationRepository.class);

        matchmakerService = new MatchmakerService(
                requestRepository,
                recommendationRepository,
                userRepository,
                profileRepository,
                compatibilityService,
                notificationRepository
        );
    }

    @Test
    @DisplayName("assignMatchmaker should succeed when matchmaker has authorized staff role")
    void testAssignMatchmakerSuccess() {
        MatchmakerRequest request = new MatchmakerRequest();
        request.setId(10L);
        User requester = new User();
        requester.setId(1L);
        requester.setFullName("Seeking Member");
        request.setUser(requester);

        User matchmaker = new User();
        matchmaker.setId(99L);
        matchmaker.setFullName("Matchmaker Sarah");
        matchmaker.setStatus(UserStatus.ACTIVE);
        Role role = new Role("ROLE_ADMIN", "Administrator");
        matchmaker.setRoles(Set.of(role));

        when(requestRepository.findById(10L)).thenReturn(Optional.of(request));
        when(userRepository.findById(99L)).thenReturn(Optional.of(matchmaker));
        when(requestRepository.save(any(MatchmakerRequest.class))).thenAnswer(i -> i.getArgument(0));

        MatchmakerRequestResponse response = matchmakerService.assignMatchmaker(10L, 99L);

        assertNotNull(response);
        assertEquals(99L, response.getMatchmakerId());
        assertEquals(MatchmakerRequestStatus.ASSIGNED.name(), response.getStatus());
        verify(requestRepository, times(1)).save(request);
    }

    @Test
    @DisplayName("assignMatchmaker should reject normal member without staff/matchmaker role")
    void testAssignMatchmakerRejectsUnauthorizedMember() {
        MatchmakerRequest request = new MatchmakerRequest();
        request.setId(10L);

        User normalUser = new User();
        normalUser.setId(22L);
        normalUser.setStatus(UserStatus.ACTIVE);
        Role userRole = new Role("ROLE_USER", "Regular User");
        normalUser.setRoles(Set.of(userRole));

        when(requestRepository.findById(10L)).thenReturn(Optional.of(request));
        when(userRepository.findById(22L)).thenReturn(Optional.of(normalUser));

        assertThrows(ForbiddenException.class, () -> matchmakerService.assignMatchmaker(10L, 22L));
        verify(requestRepository, never()).save(any());
    }

    @Test
    @DisplayName("assignMatchmaker should reject inactive or suspended matchmaker account")
    void testAssignMatchmakerRejectsInactiveAccount() {
        MatchmakerRequest request = new MatchmakerRequest();
        request.setId(10L);

        User suspendedAdmin = new User();
        suspendedAdmin.setId(55L);
        suspendedAdmin.setStatus(UserStatus.SUSPENDED);
        Role adminRole = new Role("ROLE_ADMIN", "Admin");
        suspendedAdmin.setRoles(Set.of(adminRole));

        when(requestRepository.findById(10L)).thenReturn(Optional.of(request));
        when(userRepository.findById(55L)).thenReturn(Optional.of(suspendedAdmin));

        assertThrows(BadRequestException.class, () -> matchmakerService.assignMatchmaker(10L, 55L));
    }

    @Test
    @DisplayName("recommendCandidate should use calculated compatibility score and never fabricate 75")
    void testRecommendCandidateUsesCalculatedScoreWithoutFallback() {
        User user = new User();
        user.setId(1L);
        user.setFullName("User One");

        User candidate = new User();
        candidate.setId(2L);
        candidate.setFullName("Candidate Two");

        UserProfile p1 = new UserProfile(user);
        UserProfile p2 = new UserProfile(candidate);

        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(userRepository.findById(2L)).thenReturn(Optional.of(candidate));
        when(profileRepository.findByUserId(1L)).thenReturn(Optional.of(p1));
        when(profileRepository.findByUserId(2L)).thenReturn(Optional.of(p2));

        when(compatibilityService.calculateCompatibility(p1, p2))
                .thenReturn(new CompatibilityService.CompatibilityResult(88, Collections.singletonList("Mutual alignment")));

        MatchmakerRecommendRequest req = new MatchmakerRecommendRequest();
        req.setUserId(1L);
        req.setCandidateId(2L);
        req.setReason("Deep value harmony");
        req.setMatchmakerNote("Public note for user");
        req.setPrivateNote("Confidential internal staff note");

        when(recommendationRepository.save(any(MatchmakerRecommendation.class))).thenAnswer(i -> {
            MatchmakerRecommendation rec = i.getArgument(0);
            rec.setId(500L);
            return rec;
        });

        MatchmakerRecommendationResponse res = matchmakerService.recommendCandidate(99L, req);

        assertNotNull(res);
        assertEquals(88, res.getCompatibilityScore(), "Must use real score 88, never 75 fallback");
        assertEquals("Public note for user", res.getMatchmakerNote());
    }

    @Test
    @DisplayName("respondToRecommendation should block IDOR when user is not owner")
    void testRespondToRecommendationBlocksIdor() {
        User owner = new User();
        owner.setId(1L);

        MatchmakerRecommendation rec = new MatchmakerRecommendation();
        rec.setId(100L);
        rec.setUser(owner);

        when(recommendationRepository.findById(100L)).thenReturn(Optional.of(rec));

        assertThrows(ForbiddenException.class, () -> matchmakerService.respondToRecommendation(999L, 100L, "ACCEPT"));
    }
}
