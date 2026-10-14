package com.letsmeet.service;

import com.letsmeet.dto.response.DiscoveryProfileResponse;
import com.letsmeet.entity.User;
import com.letsmeet.entity.UserPreference;
import com.letsmeet.entity.UserProfile;
import com.letsmeet.entity.enums.Gender;
import com.letsmeet.entity.enums.RelationshipIntention;
import com.letsmeet.entity.enums.UserStatus;
import com.letsmeet.repository.BlockRepository;
import com.letsmeet.repository.LikeRepository;
import com.letsmeet.repository.ProfileBoostRepository;
import com.letsmeet.repository.UserPhotoRepository;
import com.letsmeet.repository.UserPreferenceRepository;
import com.letsmeet.repository.UserProfileRepository;
import com.letsmeet.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class DiscoveryServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private UserProfileRepository profileRepository;
    @Mock
    private UserPreferenceRepository preferenceRepository;
    @Mock
    private UserPhotoRepository photoRepository;
    @Mock
    private LikeRepository likeRepository;
    @Mock
    private BlockRepository blockRepository;
    @Mock
    private ProfileBoostRepository profileBoostRepository;
    @Mock
    private CompatibilityService compatibilityService;

    @InjectMocks
    private DiscoveryService discoveryService;

    private User currentUser;
    private UserProfile currentProfile;
    private UserPreference currentPreference;

    @BeforeEach
    void setUp() {
        currentUser = new User("viewer@letsmeet.test", "hash");
        currentUser.setId(1L);
        currentUser.setStatus(UserStatus.ACTIVE);
        currentUser.setVerified(true);
        currentUser.setEmailVerified(true);

        currentProfile = new UserProfile(currentUser);
        currentProfile.setGender(Gender.MALE);
        currentProfile.setDateOfBirth(java.time.LocalDate.now().minusYears(30));
        currentProfile.setCity("San Francisco");
        currentProfile.setLatitude(37.7749);
        currentProfile.setLongitude(-122.4194);

        currentPreference = new UserPreference(currentUser);
        currentPreference.setPreferredGender(Gender.FEMALE);
        currentPreference.setPreferredMinAge(24);
        currentPreference.setPreferredMaxAge(35);
        currentPreference.setMaxDistanceKm(50);

        when(profileRepository.findByUserId(1L)).thenReturn(Optional.of(currentProfile));
        when(preferenceRepository.findByUserId(1L)).thenReturn(Optional.of(currentPreference));
        when(likeRepository.findByUserId(1L)).thenReturn(Collections.emptyList());
        when(blockRepository.findAllBlockedUserIdsForUser(1L)).thenReturn(Collections.emptyList());
    }

    private UserProfile createCandidateProfile(Long userId, String email, Gender gender, int age,
                                               boolean verified, UserStatus status, Double lat, Double lon) {
        User u = new User(email, "hash");
        u.setId(userId);
        u.setStatus(status);
        u.setVerified(verified);
        u.setEmailVerified(verified);

        UserProfile p = new UserProfile(u);
        p.setGender(gender);
        p.setDateOfBirth(java.time.LocalDate.now().minusYears(age));
        p.setCity("San Francisco");
        p.setLatitude(lat);
        p.setLongitude(lon);
        return p;
    }

    @Test
    @DisplayName("Unverified users must be excluded from discovery")
    void getDiscoveryCandidates_UnverifiedCandidate_Excluded() {
        UserProfile unverified = createCandidateProfile(2L, "unverified@letsmeet.test", Gender.FEMALE, 28, false, UserStatus.ACTIVE, 37.7749, -122.4194);
        when(profileRepository.findAll()).thenReturn(List.of(unverified));

        List<DiscoveryProfileResponse> candidates = discoveryService.getDiscoveryCandidates(1L, null, null, null, null);
        assertTrue(candidates.isEmpty(), "Unverified candidates must not appear in discovery candidates");
    }

    @Test
    @DisplayName("Banned or suspended users must be excluded from discovery")
    void getDiscoveryCandidates_BannedOrSuspendedCandidate_Excluded() {
        UserProfile banned = createCandidateProfile(3L, "banned@letsmeet.test", Gender.FEMALE, 28, true, UserStatus.BANNED, 37.7749, -122.4194);
        UserProfile suspended = createCandidateProfile(4L, "suspended@letsmeet.test", Gender.FEMALE, 29, true, UserStatus.SUSPENDED, 37.7749, -122.4194);
        when(profileRepository.findAll()).thenReturn(List.of(banned, suspended));

        List<DiscoveryProfileResponse> candidates = discoveryService.getDiscoveryCandidates(1L, null, null, null, null);
        assertTrue(candidates.isEmpty(), "Banned and suspended members must be strictly excluded from discovery");
    }

    @Test
    @DisplayName("Active verified candidate within distance is recommended")
    void getDiscoveryCandidates_ActiveVerifiedCandidate_Included() {
        UserProfile candidate = createCandidateProfile(5L, "sarah@letsmeet.test", Gender.FEMALE, 28, true, UserStatus.ACTIVE, 37.7749, -122.4194);
        when(profileRepository.findAll()).thenReturn(List.of(candidate));
        when(photoRepository.findByUserIdIn(anyList())).thenReturn(Collections.emptyList());
        when(compatibilityService.calculateCompatibility(any(), any()))
                .thenReturn(new CompatibilityService.CompatibilityResult(88, List.of("Harmonious values"), 5));
        when(profileBoostRepository.hasActiveBoost(eq(5L), any(Instant.class))).thenReturn(false);

        List<DiscoveryProfileResponse> candidates = discoveryService.getDiscoveryCandidates(1L, null, null, null, null);
        assertEquals(1, candidates.size());
        assertEquals(5L, candidates.get(0).getId());
        assertTrue(candidates.get(0).isVerified());
        assertEquals(88, candidates.get(0).getCompatibilityScore());
        assertEquals(5, candidates.get(0).getDistanceKm());
    }

    @Test
    @DisplayName("Candidates exceeding maxDistanceKm are excluded")
    void getDiscoveryCandidates_ExceedsMaxDistance_Excluded() {
        // New York coordinates (>4000km away from SF)
        UserProfile farCandidate = createCandidateProfile(6L, "far@letsmeet.test", Gender.FEMALE, 27, true, UserStatus.ACTIVE, 40.7128, -74.0060);
        when(profileRepository.findAll()).thenReturn(List.of(farCandidate));

        List<DiscoveryProfileResponse> candidates = discoveryService.getDiscoveryCandidates(1L, null, null, null, null);
        assertTrue(candidates.isEmpty(), "Candidates exceeding max distance must be excluded by hard filter");
    }

    @Test
    @DisplayName("Dealbreaker filter excludes candidate violating dealbreakers")
    void getDiscoveryCandidates_DealbreakerViolated_Excluded() {
        currentPreference.setDealbreakers("NO_SMOKING,NO_DRINKING");

        UserProfile smokerCandidate = createCandidateProfile(7L, "smoker@letsmeet.test", Gender.FEMALE, 26, true, UserStatus.ACTIVE, 37.7749, -122.4194);
        smokerCandidate.setLifestyleSmoking("DAILY");
        smokerCandidate.setLifestyleDrinking("NEVER");

        when(profileRepository.findAll()).thenReturn(List.of(smokerCandidate));

        List<DiscoveryProfileResponse> candidates = discoveryService.getDiscoveryCandidates(1L, null, null, null, null);
        assertTrue(candidates.isEmpty(), "Candidates violating dealbreaker must be excluded");
    }

    @Test
    @DisplayName("Paid boost increases discovery ranking score without modifying organic compatibility score")
    void getDiscoveryCandidates_BoostSeparation_OrganicScoreRemainsPure() {
        UserProfile candidate1 = createCandidateProfile(8L, "cand1@letsmeet.test", Gender.FEMALE, 27, true, UserStatus.ACTIVE, 37.7749, -122.4194);
        UserProfile candidate2 = createCandidateProfile(9L, "cand2@letsmeet.test", Gender.FEMALE, 28, true, UserStatus.ACTIVE, 37.7749, -122.4194);

        when(profileRepository.findAll()).thenReturn(List.of(candidate1, candidate2));
        when(photoRepository.findByUserIdIn(anyList())).thenReturn(Collections.emptyList());

        when(compatibilityService.calculateCompatibility(eq(currentProfile), eq(candidate1)))
                .thenReturn(new CompatibilityService.CompatibilityResult(75, List.of("Good alignment"), 10));
        when(compatibilityService.calculateCompatibility(eq(currentProfile), eq(candidate2)))
                .thenReturn(new CompatibilityService.CompatibilityResult(80, List.of("High alignment"), 12));

        // Candidate 1 has boost (+15 ranking bonus)
        when(profileBoostRepository.hasActiveBoost(eq(8L), any(Instant.class))).thenReturn(true);
        when(profileBoostRepository.hasActiveBoost(eq(9L), any(Instant.class))).thenReturn(false);

        List<DiscoveryProfileResponse> candidates = discoveryService.getDiscoveryCandidates(1L, null, null, null, null);
        assertEquals(2, candidates.size());

        // Boosted candidate 1 has ranking score 90 (75 + 15), so appears first
        assertEquals(8L, candidates.get(0).getId());
        assertEquals(75, candidates.get(0).getCompatibilityScore(), "Organic compatibility score must remain pure 75");
        assertEquals(90.0, candidates.get(0).getDiscoveryRankingScore(), "Discovery ranking score reflects prominence bonus");

        // Candidate 2 has organic score 80 and ranking score 80
        assertEquals(9L, candidates.get(1).getId());
        assertEquals(80, candidates.get(1).getCompatibilityScore());
        assertEquals(80.0, candidates.get(1).getDiscoveryRankingScore());
    }

    @Test
    @DisplayName("Bidirectional block excludes candidate from discovery")
    void getDiscoveryCandidates_BlockedUsers_Excluded() {
        when(blockRepository.findAllBlockedUserIdsForUser(1L)).thenReturn(List.of(15L));

        UserProfile blocked = createCandidateProfile(15L, "blocked@letsmeet.test", Gender.FEMALE, 26, true, UserStatus.ACTIVE, 37.7749, -122.4194);
        when(profileRepository.findAll()).thenReturn(List.of(blocked));

        List<DiscoveryProfileResponse> candidates = discoveryService.getDiscoveryCandidates(1L, null, null, null, null);
        assertTrue(candidates.isEmpty(), "Blocked users must not appear in discovery");
    }

    @Test
    @DisplayName("Incognito candidate must be excluded from discovery")
    void testIncognitoCandidateExcluded() {
        UserProfile incognitoProfile = createCandidateProfile(30L, "incog@letsmeet.test", Gender.FEMALE, 27, true, UserStatus.ACTIVE, 37.7749, -122.4194);
        incognitoProfile.getUser().setIsIncognito(true);

        when(profileRepository.findAll()).thenReturn(List.of(incognitoProfile));

        List<DiscoveryProfileResponse> candidates = discoveryService.getDiscoveryCandidates(1L, null, null, null, null);
        assertTrue(candidates.isEmpty(), "Incognito members must never appear in discovery feeds");
    }
}
