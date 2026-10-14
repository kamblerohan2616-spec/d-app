package com.letsmeet.service;

import com.letsmeet.dto.response.DiscoveryProfileResponse;
import com.letsmeet.entity.User;
import com.letsmeet.entity.UserPreference;
import com.letsmeet.entity.UserProfile;
import com.letsmeet.entity.enums.Gender;
import com.letsmeet.entity.enums.RelationshipIntention;
import com.letsmeet.entity.enums.UserStatus;
import com.letsmeet.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class AllProfilesDiscoveryFeedTest {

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

    private User userAlice;
    private UserProfile profileAlice;
    private UserPreference preferenceAlice;

    private User userBob;
    private UserProfile profileBob;
    private UserPreference preferenceBob;

    private UserProfile publicCandidatePriya;

    @BeforeEach
    void setUp() {
        // Viewer Alice (Prefers MALE, age 30-40, relationship intention: MARRIAGE)
        userAlice = new User("alice@letsmeet.test", "hash");
        userAlice.setId(101L);
        userAlice.setStatus(UserStatus.ACTIVE);
        userAlice.setVerified(true);
        userAlice.setEmailVerified(true);

        profileAlice = new UserProfile(userAlice);
        profileAlice.setFirstName("Alice");
        profileAlice.setLastName("Sharma");
        profileAlice.setGender(Gender.FEMALE);
        profileAlice.setDateOfBirth(LocalDate.now().minusYears(28));
        profileAlice.setRelationshipIntention(RelationshipIntention.MARRIAGE);

        preferenceAlice = new UserPreference(userAlice);
        preferenceAlice.setPreferredGender(Gender.MALE);
        preferenceAlice.setPreferredMinAge(30);
        preferenceAlice.setPreferredMaxAge(40);
        preferenceAlice.setRelationshipIntention(RelationshipIntention.MARRIAGE);
        preferenceAlice.setMaxDistanceKm(30);

        // Viewer Bob (Prefers FEMALE, age 22-26, relationship intention: CASUAL)
        userBob = new User("bob@letsmeet.test", "hash");
        userBob.setId(102L);
        userBob.setStatus(UserStatus.ACTIVE);
        userBob.setVerified(true);
        userBob.setEmailVerified(true);

        profileBob = new UserProfile(userBob);
        profileBob.setFirstName("Bob");
        profileBob.setLastName("Jones");
        profileBob.setGender(Gender.MALE);
        profileBob.setDateOfBirth(LocalDate.now().minusYears(32));
        profileBob.setRelationshipIntention(RelationshipIntention.CASUAL);

        preferenceBob = new UserPreference(userBob);
        preferenceBob.setPreferredGender(Gender.FEMALE);
        preferenceBob.setPreferredMinAge(22);
        preferenceBob.setPreferredMaxAge(26);
        preferenceBob.setRelationshipIntention(RelationshipIntention.CASUAL);
        preferenceBob.setMaxDistanceKm(20);

        // Candidate Priya: Female, age 29, intention: BUSINESS_NETWORKING (Doesn't match Alice's preferred gender or Bob's preferred age or intention!)
        User userPriya = new User("priya@letsmeet.test", "hash");
        userPriya.setId(201L);
        userPriya.setStatus(UserStatus.ACTIVE);
        userPriya.setVerified(true);
        userPriya.setEmailVerified(true);

        publicCandidatePriya = new UserProfile(userPriya);
        publicCandidatePriya.setFirstName("Priya");
        publicCandidatePriya.setLastName("Deshmukh");
        publicCandidatePriya.setGender(Gender.FEMALE);
        publicCandidatePriya.setDateOfBirth(LocalDate.now().minusYears(29));
        publicCandidatePriya.setRelationshipIntention(RelationshipIntention.BUSINESS_NETWORKING);
        publicCandidatePriya.setCity("Mumbai");
    }

    @Test
    @DisplayName("Users with different saved preferences can both discover the same eligible public profile in All Profiles mode")
    void testAllProfilesFeedDiscoversRegardlessOfSavedPreferences() {
        // Setup Alice mock
        when(profileRepository.findByUserId(101L)).thenReturn(Optional.of(profileAlice));
        when(preferenceRepository.findByUserId(101L)).thenReturn(Optional.of(preferenceAlice));
        when(likeRepository.findByUserId(101L)).thenReturn(Collections.emptyList());
        when(blockRepository.findAllBlockedUserIdsForUser(101L)).thenReturn(Collections.emptyList());
        when(profileRepository.findAll()).thenReturn(List.of(publicCandidatePriya));
        when(photoRepository.findByUserIdIn(anyList())).thenReturn(Collections.emptyList());
        when(compatibilityService.calculateCompatibility(any(), any()))
                .thenReturn(new CompatibilityService.CompatibilityResult(15, List.of("Different paths"), 100));

        // When Alice accesses allProfiles mode without explicit filter overrides
        List<DiscoveryProfileResponse> aliceFeed = discoveryService.getDiscoveryCandidatesFiltered(
                101L, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
                true, false
        );

        assertFalse(aliceFeed.isEmpty(), "Candidate must not be hidden by Alice's saved preferred gender or age");
        assertEquals(201L, aliceFeed.get(0).getId());

        // Setup Bob mock
        reset(profileRepository, preferenceRepository, likeRepository, blockRepository, photoRepository);
        when(profileRepository.findByUserId(102L)).thenReturn(Optional.of(profileBob));
        when(preferenceRepository.findByUserId(102L)).thenReturn(Optional.of(preferenceBob));
        when(likeRepository.findByUserId(102L)).thenReturn(Collections.emptyList());
        when(blockRepository.findAllBlockedUserIdsForUser(102L)).thenReturn(Collections.emptyList());
        when(profileRepository.findAll()).thenReturn(List.of(publicCandidatePriya));
        when(photoRepository.findByUserIdIn(anyList())).thenReturn(Collections.emptyList());

        // When Bob accesses allProfiles mode without explicit filter overrides
        List<DiscoveryProfileResponse> bobFeed = discoveryService.getDiscoveryCandidatesFiltered(
                102L, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
                true, false
        );

        assertFalse(bobFeed.isEmpty(), "Candidate must not be hidden by Bob's saved preferred age or intention");
        assertEquals(201L, bobFeed.get(0).getId());
    }

    @Test
    @DisplayName("Candidates with low compatibility score are not suppressed in All Profiles mode")
    void testLowCompatibilityScoreNotSuppressed() {
        when(profileRepository.findByUserId(101L)).thenReturn(Optional.of(profileAlice));
        when(preferenceRepository.findByUserId(101L)).thenReturn(Optional.of(preferenceAlice));
        when(likeRepository.findByUserId(101L)).thenReturn(Collections.emptyList());
        when(blockRepository.findAllBlockedUserIdsForUser(101L)).thenReturn(Collections.emptyList());
        when(profileRepository.findAll()).thenReturn(List.of(publicCandidatePriya));
        when(photoRepository.findByUserIdIn(anyList())).thenReturn(Collections.emptyList());

        // Low compatibility score of 12%
        when(compatibilityService.calculateCompatibility(any(), any()))
                .thenReturn(new CompatibilityService.CompatibilityResult(12, List.of("Diverse personalities"), 50));

        List<DiscoveryProfileResponse> candidates = discoveryService.getDiscoveryCandidatesFiltered(
                101L, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
                true, false
        );

        assertEquals(1, candidates.size());
        assertEquals(12, candidates.get(0).getCompatibilityScore());
    }

    @Test
    @DisplayName("Exception during compatibility calculation does not exclude the candidate profile")
    void testCompatibilityCalculationFailureDoesNotDropCandidate() {
        when(profileRepository.findByUserId(101L)).thenReturn(Optional.of(profileAlice));
        when(preferenceRepository.findByUserId(101L)).thenReturn(Optional.of(preferenceAlice));
        when(likeRepository.findByUserId(101L)).thenReturn(Collections.emptyList());
        when(blockRepository.findAllBlockedUserIdsForUser(101L)).thenReturn(Collections.emptyList());
        when(profileRepository.findAll()).thenReturn(List.of(publicCandidatePriya));
        when(photoRepository.findByUserIdIn(anyList())).thenReturn(Collections.emptyList());

        when(compatibilityService.calculateCompatibility(any(), any()))
                .thenThrow(new RuntimeException("Simulated ML engine failure"));

        List<DiscoveryProfileResponse> candidates = discoveryService.getDiscoveryCandidatesFiltered(
                101L, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
                true, false
        );

        assertEquals(1, candidates.size(), "Profile must still be discoverable when scoring calculation throws an exception");
        assertEquals(201L, candidates.get(0).getId());
    }

    @Test
    @DisplayName("Incognito, unverified, and blocked profiles remain strictly excluded in All Profiles mode")
    void testSecurityAndPrivacyExclusionsRetainedInAllProfilesMode() {
        when(profileRepository.findByUserId(101L)).thenReturn(Optional.of(profileAlice));
        when(preferenceRepository.findByUserId(101L)).thenReturn(Optional.of(preferenceAlice));
        when(likeRepository.findByUserId(101L)).thenReturn(Collections.emptyList());

        // Blocked user ID 301
        when(blockRepository.findAllBlockedUserIdsForUser(101L)).thenReturn(List.of(301L));

        User blockedUser = new User("blocked@letsmeet.test", "hash");
        blockedUser.setId(301L);
        blockedUser.setStatus(UserStatus.ACTIVE);
        blockedUser.setVerified(true);
        blockedUser.setEmailVerified(true);
        UserProfile blockedProfile = new UserProfile(blockedUser);
        blockedProfile.setFirstName("Blocked");
        blockedProfile.setLastName("User");
        blockedProfile.setGender(Gender.MALE);
        blockedProfile.setDateOfBirth(LocalDate.now().minusYears(25));

        User incognitoUser = new User("incog@letsmeet.test", "hash");
        incognitoUser.setId(302L);
        incognitoUser.setStatus(UserStatus.ACTIVE);
        incognitoUser.setVerified(true);
        incognitoUser.setEmailVerified(true);
        incognitoUser.setIsIncognito(true);
        UserProfile incognitoProfile = new UserProfile(incognitoUser);
        incognitoProfile.setFirstName("Incog");
        incognitoProfile.setLastName("User");
        incognitoProfile.setGender(Gender.MALE);
        incognitoProfile.setDateOfBirth(LocalDate.now().minusYears(25));

        User unverifiedUser = new User("unver@letsmeet.test", "hash");
        unverifiedUser.setId(303L);
        unverifiedUser.setStatus(UserStatus.ACTIVE);
        unverifiedUser.setVerified(false);
        unverifiedUser.setEmailVerified(false);
        UserProfile unverifiedProfile = new UserProfile(unverifiedUser);
        unverifiedProfile.setFirstName("Unverified");
        unverifiedProfile.setLastName("User");
        unverifiedProfile.setGender(Gender.MALE);
        unverifiedProfile.setDateOfBirth(LocalDate.now().minusYears(25));

        when(profileRepository.findAll()).thenReturn(List.of(blockedProfile, incognitoProfile, unverifiedProfile));

        List<DiscoveryProfileResponse> candidates = discoveryService.getDiscoveryCandidatesFiltered(
                101L, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
                true, false
        );

        assertTrue(candidates.isEmpty(), "Blocked, incognito, and unverified users must never appear in discovery feeds");
    }

    @Test
    @DisplayName("Explore All with includeInteracted returns previously liked candidates with interaction status")
    void testExploreAllWithIncludeInteractedReturnsCandidatesWithStatus() {
        when(profileRepository.findByUserId(101L)).thenReturn(Optional.of(profileAlice));
        when(preferenceRepository.findByUserId(101L)).thenReturn(Optional.of(preferenceAlice));

        com.letsmeet.entity.Like interaction = new com.letsmeet.entity.Like(userAlice, publicCandidatePriya.getUser(), com.letsmeet.entity.enums.ActionType.LIKE);
        when(likeRepository.findByUserId(101L)).thenReturn(List.of(interaction));
        when(blockRepository.findAllBlockedUserIdsForUser(101L)).thenReturn(Collections.emptyList());
        when(profileRepository.findAll()).thenReturn(List.of(publicCandidatePriya));
        when(photoRepository.findByUserIdIn(anyList())).thenReturn(Collections.emptyList());

        List<DiscoveryProfileResponse> candidates = discoveryService.getDiscoveryCandidatesFiltered(
                101L, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
                true, true
        );

        assertEquals(1, candidates.size());
        assertTrue(candidates.get(0).isLiked(), "Candidate must be flagged as previously liked");
        assertEquals("LIKE", candidates.get(0).getPreviousAction());
    }
}
