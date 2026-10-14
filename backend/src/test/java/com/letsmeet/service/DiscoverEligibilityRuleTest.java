package com.letsmeet.service;

import com.letsmeet.dto.response.DiscoveryProfileResponse;
import com.letsmeet.entity.*;
import com.letsmeet.entity.enums.Gender;
import com.letsmeet.entity.enums.ProfileVisibility;
import com.letsmeet.entity.enums.RelationshipIntention;
import com.letsmeet.entity.enums.UserStatus;
import com.letsmeet.repository.*;
import com.letsmeet.util.SecurityUtils;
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
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class DiscoverEligibilityRuleTest {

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
    @Mock
    private MatchRepository matchRepository;

    @InjectMocks
    private DiscoveryService discoveryService;

    private User viewerUser;
    private UserProfile viewerProfile;
    private UserPreference viewerPreference;

    @BeforeEach
    void setUp() {
        viewerUser = new User("viewer@letsmeet.test", "passHash");
        viewerUser.setId(10L);
        viewerUser.setStatus(UserStatus.ACTIVE);
        viewerUser.setEmailVerified(true);

        viewerProfile = new UserProfile(viewerUser);
        viewerProfile.setFirstName("Viewer");
        viewerProfile.setLastName("User");
        viewerProfile.setGender(Gender.MALE);
        viewerProfile.setDateOfBirth(LocalDate.now().minusYears(26));

        viewerPreference = new UserPreference(viewerUser);
        viewerPreference.setPreferredGender(Gender.FEMALE);
        viewerPreference.setPreferredMinAge(22);
        viewerPreference.setPreferredMaxAge(30);
        viewerPreference.setRelationshipIntention(RelationshipIntention.COMMITTED_RELATIONSHIP);

        when(profileRepository.findByUserId(10L)).thenReturn(Optional.of(viewerProfile));
        when(preferenceRepository.findByUserId(10L)).thenReturn(Optional.of(viewerPreference));
        when(likeRepository.findByUserId(10L)).thenReturn(Collections.emptyList());
        when(blockRepository.findAllBlockedUserIdsForUser(10L)).thenReturn(Collections.emptyList());
    }

    private UserProfile createCandidate(Long id, String email, String first, String last, Gender gender, LocalDate dob, boolean emailVerified, UserStatus status) {
        User u = new User(email, "passHash");
        u.setId(id);
        u.setStatus(status);
        u.setEmailVerified(emailVerified);
        u.setPhoneVerified(false);
        u.setIdentityVerified(false); // NO government ID

        UserProfile p = new UserProfile(u);
        p.setFirstName(first);
        p.setLastName(last);
        p.setGender(gender);
        p.setDateOfBirth(dob);
        p.setCity("Mumbai");
        return p;
    }

    @Test
    @DisplayName("1. Newly registered but unverified users do not appear in Discover")
    void testNewlyRegisteredUnverifiedUsers_DoNotAppear() {
        UserProfile unverifiedCandidate = createCandidate(20L, "unverified@letsmeet.test", "Pooja", "Patel",
                Gender.FEMALE, LocalDate.now().minusYears(24), false, UserStatus.ACTIVE);

        when(profileRepository.findAll()).thenReturn(List.of(unverifiedCandidate));

        List<DiscoveryProfileResponse> results = discoveryService.getDiscoveryCandidatesFiltered(
                10L, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
                true, false
        );

        assertTrue(results.isEmpty(), "Unverified candidate must not appear in Discover");
    }

    @Test
    @DisplayName("2. Verified, active, complete adult profiles appear without identity documents or admin approval")
    void testVerifiedActiveAdultProfile_AppearsWithoutGovernmentIdOrAdminApproval() {
        UserProfile eligibleCandidate = createCandidate(25L, "eligible@letsmeet.test", "Aarav", "Mehta",
                Gender.FEMALE, LocalDate.now().minusYears(23), true, UserStatus.ACTIVE);

        assertFalse(eligibleCandidate.getUser().isVerified(), "Must not have government ID verified");
        assertTrue(eligibleCandidate.getUser().isEmailVerified(), "Must be email verified");
        assertTrue(eligibleCandidate.hasRequiredDiscoveryFields(), "Must have required discovery fields");

        when(profileRepository.findAll()).thenReturn(List.of(eligibleCandidate));
        when(photoRepository.findByUserIdIn(anyList())).thenReturn(Collections.emptyList());

        List<DiscoveryProfileResponse> results = discoveryService.getDiscoveryCandidatesFiltered(
                10L, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
                true, false
        );

        assertEquals(1, results.size());
        assertEquals(25L, results.get(0).getId());
        assertTrue(results.get(0).isEmailVerified(), "Response must reflect email verified status");
        assertFalse(results.get(0).isVerified(), "Trust badge must remain false without ID docs");
    }

    @Test
    @DisplayName("3. Users under 18 and incomplete profiles remain excluded")
    void testUnder18AndIncompleteProfiles_RemainExcluded() {
        // Under 18 (17 years old)
        UserProfile underage = createCandidate(31L, "underage@letsmeet.test", "Young", "Person",
                Gender.FEMALE, LocalDate.now().minusYears(17), true, UserStatus.ACTIVE);

        // Future date of birth
        UserProfile futureDob = createCandidate(32L, "future@letsmeet.test", "Time", "Traveler",
                Gender.FEMALE, LocalDate.now().plusDays(1), true, UserStatus.ACTIVE);

        // Missing first name
        UserProfile missingFirst = createCandidate(33L, "nofirst@letsmeet.test", "   ", "ValidLast",
                Gender.FEMALE, LocalDate.now().minusYears(22), true, UserStatus.ACTIVE);

        // Missing last name
        UserProfile missingLast = createCandidate(34L, "nolast@letsmeet.test", "ValidFirst", "",
                Gender.FEMALE, LocalDate.now().minusYears(22), true, UserStatus.ACTIVE);

        // Missing gender
        UserProfile missingGender = createCandidate(35L, "nogender@letsmeet.test", "ValidFirst", "ValidLast",
                null, LocalDate.now().minusYears(22), true, UserStatus.ACTIVE);

        // Missing date of birth
        UserProfile missingDob = createCandidate(36L, "nodob@letsmeet.test", "ValidFirst", "ValidLast",
                Gender.FEMALE, null, true, UserStatus.ACTIVE);

        when(profileRepository.findAll()).thenReturn(List.of(underage, futureDob, missingFirst, missingLast, missingGender, missingDob));

        List<DiscoveryProfileResponse> results = discoveryService.getDiscoveryCandidatesFiltered(
                10L, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
                true, false
        );

        assertTrue(results.isEmpty(), "All underage and incomplete profiles must be strictly excluded from Discover");
    }

    @Test
    @DisplayName("4. Completing a profile makes it eligible automatically without manual admin approval")
    void testCompletingProfile_MakesItEligibleAutomatically() {
        UserProfile profile = createCandidate(40L, "incomplete@letsmeet.test", "Divya", "Kapoor",
                null, null, true, UserStatus.ACTIVE);

        // Initially incomplete
        assertFalse(profile.hasRequiredDiscoveryFields());
        when(profileRepository.findAll()).thenReturn(List.of(profile));

        List<DiscoveryProfileResponse> initialFeed = discoveryService.getDiscoveryCandidatesFiltered(
                10L, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
                true, false
        );
        assertTrue(initialFeed.isEmpty(), "Initially incomplete candidate must be excluded");

        // User updates missing fields: gender and adult DOB
        profile.setGender(Gender.FEMALE);
        profile.setDateOfBirth(LocalDate.now().minusYears(24));

        assertTrue(profile.hasRequiredDiscoveryFields(), "Now has required fields");
        when(photoRepository.findByUserIdIn(anyList())).thenReturn(Collections.emptyList());

        List<DiscoveryProfileResponse> updatedFeed = discoveryService.getDiscoveryCandidatesFiltered(
                10L, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
                true, false
        );
        assertEquals(1, updatedFeed.size(), "After completing fields, candidate automatically appears in Discover");
        assertEquals(40L, updatedFeed.get(0).getId());
    }

    @Test
    @DisplayName("5. In Explore All Candidates (allProfiles=true), saved matching preferences and low compatibility scores do not hide users")
    void testAllProfiles_DoesNotExcludeForSavedPreferencesOrLowScore() {
        // Viewer prefers FEMALE, age 22-30, COMMITTED_RELATIONSHIP
        // Candidate is MALE, age 35, CASUAL, low compatibility score of 8%
        UserProfile candidate = createCandidate(50L, "different@letsmeet.test", "Kabir", "Sen",
                Gender.MALE, LocalDate.now().minusYears(35), true, UserStatus.ACTIVE);
        candidate.setRelationshipIntention(RelationshipIntention.CASUAL);

        when(profileRepository.findAll()).thenReturn(List.of(candidate));
        when(photoRepository.findByUserIdIn(anyList())).thenReturn(Collections.emptyList());
        when(compatibilityService.calculateCompatibility(any(), any()))
                .thenReturn(new CompatibilityService.CompatibilityResult(8, List.of("Diverse lifestyles"), 50));

        // When requesting allProfiles = true
        List<DiscoveryProfileResponse> feed = discoveryService.getDiscoveryCandidatesFiltered(
                10L, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
                true, false
        );

        assertFalse(feed.isEmpty(), "Candidate must not be excluded in Explore All Candidates mode");
        assertEquals(50L, feed.get(0).getId());
        assertEquals(8, feed.get(0).getCompatibilityScore());
    }

    @Test
    @DisplayName("6. Suspended, blocked, incognito, hidden and matches-only profiles remain protected")
    void testModerationAndPrivacyRestrictions_RemainProtected() {
        UserProfile suspendedCandidate = createCandidate(61L, "suspended@letsmeet.test", "Suspended", "User",
                Gender.FEMALE, LocalDate.now().minusYears(25), true, UserStatus.SUSPENDED);

        UserProfile bannedCandidate = createCandidate(62L, "banned@letsmeet.test", "Banned", "User",
                Gender.FEMALE, LocalDate.now().minusYears(25), true, UserStatus.BANNED);

        UserProfile incognitoCandidate = createCandidate(63L, "incognito@letsmeet.test", "Incognito", "User",
                Gender.FEMALE, LocalDate.now().minusYears(25), true, UserStatus.ACTIVE);
        incognitoCandidate.getUser().setIsIncognito(true);

        UserProfile blockedCandidate = createCandidate(64L, "blocked@letsmeet.test", "Blocked", "User",
                Gender.FEMALE, LocalDate.now().minusYears(25), true, UserStatus.ACTIVE);
        when(blockRepository.isBlocked(anyLong(), anyLong())).thenAnswer(inv -> Long.valueOf(64L).equals(inv.getArgument(0)));

        UserProfile hiddenCandidate = createCandidate(65L, "hidden@letsmeet.test", "Hidden", "User",
                Gender.FEMALE, LocalDate.now().minusYears(25), true, UserStatus.ACTIVE);
        UserPreference hiddenPref = new UserPreference(hiddenCandidate.getUser());
        hiddenPref.setProfileVisibility(ProfileVisibility.HIDDEN);
        hiddenCandidate.getUser().setPreference(hiddenPref);

        UserProfile matchesOnlyCandidate = createCandidate(66L, "matches@letsmeet.test", "MatchesOnly", "User",
                Gender.FEMALE, LocalDate.now().minusYears(25), true, UserStatus.ACTIVE);
        UserPreference matchesOnlyPref = new UserPreference(matchesOnlyCandidate.getUser());
        matchesOnlyPref.setProfileVisibility(ProfileVisibility.MATCHES_ONLY);
        matchesOnlyCandidate.getUser().setPreference(matchesOnlyPref);

        when(profileRepository.findAll()).thenReturn(List.of(
                suspendedCandidate, bannedCandidate, incognitoCandidate,
                blockedCandidate, hiddenCandidate, matchesOnlyCandidate
        ));

        List<DiscoveryProfileResponse> feed = discoveryService.getDiscoveryCandidatesFiltered(
                10L, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
                true, false
        );

        assertTrue(feed.isEmpty(), "All suspended, blocked, incognito, hidden, and non-matched matches-only profiles must be protected");
    }

    @Test
    @DisplayName("7. Users cannot discover themselves in Discover feed")
    void testSelfDiscovery_Excluded() {
        UserProfile selfCandidate = createCandidate(10L, "viewer@letsmeet.test", "Viewer", "User",
                Gender.MALE, LocalDate.now().minusYears(26), true, UserStatus.ACTIVE);

        when(profileRepository.findAll()).thenReturn(List.of(selfCandidate));

        List<DiscoveryProfileResponse> feed = discoveryService.getDiscoveryCandidatesFiltered(
                10L, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
                true, false
        );

        assertTrue(feed.isEmpty(), "Users must never discover themselves");
    }

    @Test
    @DisplayName("8. Identity verification alone without email or phone verification does not grant discovery eligibility")
    void testIdentityVerificationAloneWithoutContactVerification_Excluded() {
        UserProfile candidate = createCandidate(70L, "govonly@letsmeet.test", "GovOnly", "User",
                Gender.FEMALE, LocalDate.now().minusYears(25), false, UserStatus.ACTIVE);
        candidate.getUser().setIdentityVerified(true);
        candidate.getUser().setEmailVerified(false);
        candidate.getUser().setPhoneVerified(false);

        when(profileRepository.findAll()).thenReturn(List.of(candidate));

        List<DiscoveryProfileResponse> feed = discoveryService.getDiscoveryCandidatesFiltered(
                10L, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
                true, false
        );

        assertTrue(feed.isEmpty(), "User with only government ID but no verified email or phone must be excluded");
        assertFalse(candidate.getUser().isEligibleForDiscovery(), "User entity isEligibleForDiscovery must return false");
    }
}
