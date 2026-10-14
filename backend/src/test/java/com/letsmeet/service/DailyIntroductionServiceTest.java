package com.letsmeet.service;


import com.letsmeet.dto.response.DailyIntroductionResponse;
import com.letsmeet.dto.response.UserProfileResponse;
import com.letsmeet.entity.*;
import com.letsmeet.entity.enums.Gender;
import com.letsmeet.entity.enums.UserStatus;
import com.letsmeet.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class DailyIntroductionServiceTest {

    @Mock
    private DailyIntroductionRepository dailyIntroductionRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private UserProfileRepository profileRepository;

    @Mock
    private UserPreferenceRepository preferenceRepository;

    @Mock
    private LikeRepository likeRepository;

    @Mock
    private BlockRepository blockRepository;

    @Mock
    private CompatibilityService compatibilityService;

    @Mock
    private UserProfileService userProfileService;

    @InjectMocks
    private DailyIntroductionService dailyIntroductionService;

    private User currentUser;
    private UserProfile currentProfile;
    private User candidateUser;
    private UserProfile candidateProfile;

    @BeforeEach
    void setUp() {
        currentUser = new User("user@letsmeet.test", "hash");
        currentUser.setId(1L);
        currentUser.setStatus(UserStatus.ACTIVE);

        currentProfile = new UserProfile(currentUser);
        currentProfile.setGender(Gender.MALE);

        candidateUser = new User("candidate@letsmeet.test", "hash");
        candidateUser.setId(2L);
        candidateUser.setStatus(UserStatus.ACTIVE);
        candidateUser.setEmailVerified(true);

        candidateProfile = new UserProfile(candidateUser);
        candidateProfile.setFirstName("Priya");
        candidateProfile.setLastName("Sharma");
        candidateProfile.setGender(Gender.FEMALE);
        candidateProfile.setDateOfBirth(LocalDate.now().minusYears(26));
    }

    @Test
    @DisplayName("Returns existing persistent introductions for today without re-generating")
    void getDailyIntroductions_Existing_ReturnsPersistent() {
        LocalDate today = LocalDate.now();
        DailyIntroduction existing = new DailyIntroduction(1L, 2L, today, 88, "High Affinity", "Shared Values||Similar Lifestyle", 12, 1);
        existing.setRelationshipIntentions(90);
        existing.setCoreValuesFamily(85);
        existing.setLifestylePillar(80);
        existing.setInterestsScore(75);
        existing.setProximityScore(70);

        when(userRepository.findById(1L)).thenReturn(Optional.of(currentUser));
        when(dailyIntroductionRepository.findByUserIdAndRecommendationDateOrderByRankOrderAsc(1L, today))
                .thenReturn(List.of(existing));
        when(userRepository.findById(2L)).thenReturn(Optional.of(candidateUser));
        when(blockRepository.isBlocked(1L, 2L)).thenReturn(false);
        when(blockRepository.isBlocked(2L, 1L)).thenReturn(false);

        UserProfileResponse upr = new UserProfileResponse();
        upr.setFirstName("Priya");
        when(userProfileService.getProfile(1L, 2L)).thenReturn(upr);

        List<DailyIntroductionResponse> result = dailyIntroductionService.getDailyIntroductions(1L);

        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals(2L, result.get(0).getCandidateUserId());
        assertEquals(88, result.get(0).getCompatibilityScore());
        assertEquals("High Affinity", result.get(0).getCompatibilityLabel());
        assertEquals(2, result.get(0).getWhyConnect().size());
        assertEquals(90, result.get(0).getRelationshipIntentions());
        assertEquals(85, result.get(0).getCoreValuesFamily());
        assertEquals(80, result.get(0).getLifestylePillar());
        assertEquals(75, result.get(0).getInterestsScore());
        assertEquals(70, result.get(0).getProximityScore());
        // Verify no new entities were saved since today already exists
        verify(dailyIntroductionRepository, never()).save(any(DailyIntroduction.class));
    }

    @Test
    @DisplayName("Generates new deterministic daily recommendations and persists them when none exist today")
    void getDailyIntroductions_NoneExist_GeneratesAndPersists() {
        LocalDate today = LocalDate.now();

        when(userRepository.findById(1L)).thenReturn(Optional.of(currentUser));
        when(dailyIntroductionRepository.findByUserIdAndRecommendationDateOrderByRankOrderAsc(1L, today))
                .thenReturn(Collections.emptyList());

        when(profileRepository.findByUserId(1L)).thenReturn(Optional.of(currentProfile));
        when(preferenceRepository.findByUserId(1L)).thenReturn(Optional.empty());
        when(likeRepository.findByUserId(1L)).thenReturn(Collections.emptyList());
        when(blockRepository.findAllBlockedUserIdsForUser(1L)).thenReturn(Collections.emptyList());

        when(profileRepository.findAll()).thenReturn(List.of(currentProfile, candidateProfile));

        CompatibilityService.CompatibilityResult mockScore = new CompatibilityService.CompatibilityResult(85, List.of("Values Alignment"), 10);
        when(compatibilityService.calculateCompatibility(any(), any())).thenReturn(mockScore);

        UserProfileResponse upr = new UserProfileResponse();
        upr.setFirstName("Priya");
        when(userProfileService.getProfile(1L, 2L)).thenReturn(upr);

        List<DailyIntroductionResponse> result = dailyIntroductionService.getDailyIntroductions(1L);

        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals(2L, result.get(0).getCandidateUserId());
        assertEquals(85, result.get(0).getCompatibilityScore());
        verify(dailyIntroductionRepository, times(1)).save(any(DailyIntroduction.class));
    }

    @Test
    @DisplayName("Blocked users are excluded from new daily introductions")
    void getDailyIntroductions_BlockedCandidate_Excluded() {
        LocalDate today = LocalDate.now();

        when(userRepository.findById(1L)).thenReturn(Optional.of(currentUser));
        when(dailyIntroductionRepository.findByUserIdAndRecommendationDateOrderByRankOrderAsc(1L, today))
                .thenReturn(Collections.emptyList());

        when(profileRepository.findByUserId(1L)).thenReturn(Optional.of(currentProfile));
        when(preferenceRepository.findByUserId(1L)).thenReturn(Optional.empty());
        when(likeRepository.findByUserId(1L)).thenReturn(Collections.emptyList());
        when(blockRepository.findAllBlockedUserIdsForUser(1L)).thenReturn(List.of(2L)); // 2L is blocked

        when(profileRepository.findAll()).thenReturn(List.of(currentProfile, candidateProfile));

        List<DailyIntroductionResponse> result = dailyIntroductionService.getDailyIntroductions(1L);

        assertTrue(result.isEmpty());
        verify(dailyIntroductionRepository, never()).save(any(DailyIntroduction.class));
    }

    @Test
    @DisplayName("Backward compatibility: older persistent records with null pillars return null gracefully")
    void getDailyIntroductions_OlderRecordWithNullPillars_ReturnsNullGracefully() {
        LocalDate today = LocalDate.now();
        DailyIntroduction olderRecord = new DailyIntroduction(1L, 2L, today, 82, "Promising Alignment", "Common Interests", 5, 1);
        // Pillars are null as in older records

        when(userRepository.findById(1L)).thenReturn(Optional.of(currentUser));
        when(dailyIntroductionRepository.findByUserIdAndRecommendationDateOrderByRankOrderAsc(1L, today))
                .thenReturn(List.of(olderRecord));
        when(userRepository.findById(2L)).thenReturn(Optional.of(candidateUser));
        when(blockRepository.isBlocked(1L, 2L)).thenReturn(false);
        when(blockRepository.isBlocked(2L, 1L)).thenReturn(false);

        UserProfileResponse upr = new UserProfileResponse();
        upr.setFirstName("Priya");
        when(userProfileService.getProfile(1L, 2L)).thenReturn(upr);

        List<DailyIntroductionResponse> result = dailyIntroductionService.getDailyIntroductions(1L);

        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals(82, result.get(0).getCompatibilityScore());
        assertNull(result.get(0).getRelationshipIntentions());
        assertNull(result.get(0).getCoreValuesFamily());
        assertNull(result.get(0).getLifestylePillar());
        assertNull(result.get(0).getInterestsScore());
        assertNull(result.get(0).getProximityScore());
    }
}
