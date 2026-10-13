package com.letsmeet.service;

import com.letsmeet.entity.Like;
import com.letsmeet.entity.Match;
import com.letsmeet.entity.User;
import com.letsmeet.entity.UserProfile;
import com.letsmeet.entity.enums.ActionType;
import com.letsmeet.exception.BadRequestException;
import com.letsmeet.exception.ForbiddenException;
import com.letsmeet.repository.BlockRepository;
import com.letsmeet.repository.LikeRepository;
import com.letsmeet.repository.MatchRepository;
import com.letsmeet.repository.NotificationRepository;
import com.letsmeet.repository.UserProfileRepository;
import com.letsmeet.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.Collections;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class InteractionServiceTest {

    private UserRepository userRepository;
    private UserProfileRepository profileRepository;
    private LikeRepository likeRepository;
    private MatchRepository matchRepository;
    private BlockRepository blockRepository;
    private NotificationRepository notificationRepository;
    private CompatibilityService compatibilityService;
    private MembershipEntitlementService entitlementService;
    private InteractionService interactionService;

    @BeforeEach
    void setUp() {
        userRepository = mock(UserRepository.class);
        profileRepository = mock(UserProfileRepository.class);
        likeRepository = mock(LikeRepository.class);
        matchRepository = mock(MatchRepository.class);
        blockRepository = mock(BlockRepository.class);
        notificationRepository = mock(NotificationRepository.class);
        compatibilityService = mock(CompatibilityService.class);
        entitlementService = mock(MembershipEntitlementService.class);

        interactionService = new InteractionService(
                userRepository,
                profileRepository,
                likeRepository,
                matchRepository,
                blockRepository,
                notificationRepository,
                compatibilityService,
                entitlementService
        );
    }

    @Test
    @DisplayName("Should prevent self-like")
    void testSelfLikeThrowsException() {
        assertThrows(BadRequestException.class, () -> interactionService.likeUser(1L, 1L, null));
    }

    @Test
    @DisplayName("Should prevent self-pass")
    void testSelfPassThrowsException() {
        assertThrows(BadRequestException.class, () -> interactionService.passUser(1L, 1L));
    }

    @Test
    @DisplayName("Should reject interaction when users are blocked in either direction")
    void testBlockedInteractionThrowsException() {
        when(blockRepository.isBlocked(1L, 2L)).thenReturn(true);
        when(userRepository.findById(1L)).thenReturn(Optional.of(new User()));
        when(userRepository.findById(2L)).thenReturn(Optional.of(new User()));

        assertThrows(BadRequestException.class, () -> interactionService.likeUser(1L, 2L, null));
        assertThrows(BadRequestException.class, () -> interactionService.passUser(1L, 2L));
    }

    @Test
    @DisplayName("Should enforce server-side daily like limit when quota exceeded")
    void testDailyLikeLimitExceededThrowsForbidden() {
        User u1 = new User();
        u1.setId(1L);
        User u2 = new User();
        u2.setId(2L);

        when(userRepository.findById(1L)).thenReturn(Optional.of(u1));
        when(userRepository.findById(2L)).thenReturn(Optional.of(u2));
        when(blockRepository.isBlocked(1L, 2L)).thenReturn(false);
        doThrow(new ForbiddenException("Daily like quota reached (5 likes/day). Upgrade to Plus or Premium."))
                .when(entitlementService).checkAndConsumeDailyLike(1L, 2L);

        assertThrows(ForbiddenException.class, () -> interactionService.likeUser(1L, 2L, null));
    }

    @Test
    @DisplayName("Should detect mutual match and persist match entity")
    void testMutualMatchCreation() {
        User u1 = new User();
        u1.setId(1L);
        u1.setFullName("User One");

        User u2 = new User();
        u2.setId(2L);
        u2.setFullName("User Two");

        when(userRepository.findById(1L)).thenReturn(Optional.of(u1));
        when(userRepository.findById(2L)).thenReturn(Optional.of(u2));
        when(blockRepository.isBlocked(1L, 2L)).thenReturn(false);
        when(likeRepository.findByUserIdAndTargetUserId(1L, 2L)).thenReturn(Optional.empty());

        // Target user ALREADY likes user 1
        when(likeRepository.existsLikeBetween(2L, 1L, ActionType.LIKE)).thenReturn(true);
        when(matchRepository.findBetweenUsers(1L, 2L)).thenReturn(Optional.empty());

        when(compatibilityService.calculateCompatibility(any(), any()))
                .thenReturn(new CompatibilityService.CompatibilityResult(94, Collections.singletonList("Mutual passion")));

        Match savedMatch = new Match(u1, u2, 94);
        savedMatch.setId(100L);
        when(matchRepository.save(any(Match.class))).thenReturn(savedMatch);

        InteractionService.InteractionResult result = interactionService.likeUser(1L, 2L, "Intentional connection");

        assertTrue(result.isMatch());
        assertNotNull(result.getMatchDetails());
        assertEquals(100L, result.getMatchDetails().getMatchId());

        verify(entitlementService, times(1)).checkAndConsumeDailyLike(1L, 2L);
        verify(matchRepository, times(1)).save(any(Match.class));
        verify(notificationRepository, times(2)).save(any());
    }
}
