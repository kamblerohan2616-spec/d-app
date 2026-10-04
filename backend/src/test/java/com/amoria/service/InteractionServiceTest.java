package com.amoria.service;

import com.amoria.entity.Like;
import com.amoria.entity.Match;
import com.amoria.entity.User;
import com.amoria.entity.UserProfile;
import com.amoria.entity.enums.ActionType;
import com.amoria.exception.BadRequestException;
import com.amoria.repository.BlockRepository;
import com.amoria.repository.LikeRepository;
import com.amoria.repository.MatchRepository;
import com.amoria.repository.NotificationRepository;
import com.amoria.repository.UserProfileRepository;
import com.amoria.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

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

        interactionService = new InteractionService(
                userRepository,
                profileRepository,
                likeRepository,
                matchRepository,
                blockRepository,
                notificationRepository,
                compatibilityService
        );
    }

    @Test
    @DisplayName("Should prevent self-like")
    void testSelfLikeThrowsException() {
        assertThrows(BadRequestException.class, () -> interactionService.likeUser(1L, 1L, null));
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

        verify(matchRepository, times(1)).save(any(Match.class));
        verify(notificationRepository, times(2)).save(any());
    }
}
