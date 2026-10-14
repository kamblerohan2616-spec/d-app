package com.letsmeet.service;

import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.letsmeet.dto.request.UpdateProfileRequest;
import com.letsmeet.dto.response.ApiResponse;
import com.letsmeet.entity.User;
import com.letsmeet.entity.UserProfile;
import com.letsmeet.entity.enums.*;
import com.letsmeet.exception.GlobalExceptionHandler;
import com.letsmeet.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class ProfileSaveAndEnumHandlingTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private UserProfileRepository profileRepository;
    @Mock
    private UserPreferenceRepository preferenceRepository;
    @Mock
    private UserPhotoRepository photoRepository;
    @Mock
    private MatchRepository matchRepository;
    @Mock
    private BlockRepository blockRepository;
    @Mock
    private FileStorageService fileStorageService;
    @Mock
    private AuthService authService;
    @Mock
    private MembershipEntitlementService entitlementService;
    @Mock
    private DailyIntroductionRepository dailyIntroductionRepository;
    @Mock
    private InterestRepository interestRepository;

    @InjectMocks
    private UserProfileService userProfileService;

    private ObjectMapper objectMapper;

    @BeforeEach
    void setUp() {
        objectMapper = new ObjectMapper();
        objectMapper.configure(DeserializationFeature.ACCEPT_EMPTY_STRING_AS_NULL_OBJECT, true);
        objectMapper.configure(DeserializationFeature.READ_UNKNOWN_ENUM_VALUES_AS_NULL, true);
        objectMapper.configure(com.fasterxml.jackson.databind.MapperFeature.ACCEPT_CASE_INSENSITIVE_ENUMS, true);
    }

    @Test
    @DisplayName("Empty string enum fields from frontend deserialize to null without throwing 500")
    void testEmptyStringEnumsDeserializeToNull() throws Exception {
        String jsonPayload = "{\n" +
                "  \"firstName\": \"Alex\",\n" +
                "  \"lastName\": \"Verma\",\n" +
                "  \"gender\": \"\",\n" +
                "  \"relationshipIntention\": \"\",\n" +
                "  \"maritalStatus\": \"\",\n" +
                "  \"childrenStatus\": \"\",\n" +
                "  \"childrenLivingArrangement\": \"\",\n" +
                "  \"futureChildrenPreference\": \"\",\n" +
                "  \"remarriageTimeline\": \"\",\n" +
                "  \"shieldPrivatePhotos\": true,\n" +
                "  \"secondChancePrivacy\": \"PUBLIC\"\n" +
                "}";

        UpdateProfileRequest request = objectMapper.readValue(jsonPayload, UpdateProfileRequest.class);

        assertNotNull(request);
        assertEquals("Alex", request.getFirstName());
        assertEquals("Verma", request.getLastName());
        assertNull(request.getGender(), "Empty gender string must deserialize to null");
        assertNull(request.getRelationshipIntention(), "Empty intention string must deserialize to null");
        assertNull(request.getMaritalStatus(), "Empty marital status string must deserialize to null");
        assertNull(request.getChildrenStatus(), "Empty children status string must deserialize to null");
        assertNull(request.getChildrenLivingArrangement(), "Empty arrangement string must deserialize to null");
        assertNull(request.getFutureChildrenPreference(), "Empty future children string must deserialize to null");
        assertNull(request.getRemarriageTimeline(), "Empty remarriage timeline string must deserialize to null");
        assertTrue(request.getPhotoShieldEnabled(), "shieldPrivatePhotos alias must map to photoShieldEnabled");
        assertEquals(SectionPrivacy.PUBLIC, request.getRemarriagePrivacy(), "secondChancePrivacy alias must map to remarriagePrivacy");
    }

    @Test
    @DisplayName("Case-insensitive enums deserialize properly")
    void testCaseInsensitiveEnumDeserialization() throws Exception {
        String jsonPayload = "{\n" +
                "  \"gender\": \"male\",\n" +
                "  \"maritalStatus\": \"divorced\",\n" +
                "  \"childrenStatus\": \"has_children\"\n" +
                "}";

        UpdateProfileRequest request = objectMapper.readValue(jsonPayload, UpdateProfileRequest.class);
        assertEquals(Gender.MALE, request.getGender());
        assertEquals(MaritalStatus.DIVORCED, request.getMaritalStatus());
        assertEquals(ChildrenStatus.HAS_CHILDREN, request.getChildrenStatus());
    }

    @Test
    @DisplayName("Profile update synchronizes firstName and lastName to profile and user.fullName")
    void testProfileUpdateNamesSync() {
        User user = new User("member@letsmeet.test", "hash");
        user.setId(10L);
        user.setFullName("Old Name");

        UserProfile profile = new UserProfile(user);
        profile.setFirstName("Old");
        profile.setLastName("Name");

        when(userRepository.findById(10L)).thenReturn(Optional.of(user));
        when(profileRepository.findByUserId(10L)).thenReturn(Optional.of(profile));
        when(profileRepository.save(any(UserProfile.class))).thenAnswer(inv -> inv.getArgument(0));

        UpdateProfileRequest req = new UpdateProfileRequest();
        req.setFirstName("Vikram");
        req.setLastName("Mehta");
        req.setBio("Passionate tech lead and traveler");

        userProfileService.updateProfile(10L, req);

        assertEquals("Vikram", profile.getFirstName());
        assertEquals("Mehta", profile.getLastName());
        assertEquals("Vikram Mehta", user.getFullName());
        assertEquals("Passionate tech lead and traveler", profile.getBio());
        verify(userRepository, atLeastOnce()).save(user);
        verify(profileRepository).save(profile);
    }

    @Test
    @DisplayName("GlobalExceptionHandler returns HTTP 400 with INVALID_INPUT_FORMAT for unreadable payloads")
    void testGlobalExceptionHandlerHttpMessageNotReadable() {
        GlobalExceptionHandler handler = new GlobalExceptionHandler();
        HttpMessageNotReadableException ex = new HttpMessageNotReadableException("Invalid input JSON format");

        ResponseEntity<ApiResponse<Void>> response = handler.handleHttpMessageNotReadable(ex);

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("INVALID_INPUT_FORMAT", response.getBody().getCode());
        assertFalse(response.getBody().isSuccess());
    }

    @Test
    @DisplayName("Non-entitled user attempting to enable Photo Shield does not crash profile save; shield remains disabled")
    void testPhotoShieldForNonEntitledUserGracefulFallback() {
        User user = new User("free@letsmeet.test", "hash");
        user.setId(20L);
        UserProfile profile = new UserProfile(user);

        when(userRepository.findById(20L)).thenReturn(Optional.of(user));
        when(profileRepository.findByUserId(20L)).thenReturn(Optional.of(profile));
        when(profileRepository.save(any(UserProfile.class))).thenAnswer(inv -> inv.getArgument(0));
        when(entitlementService.hasPhotoShield(20L)).thenReturn(false);

        UpdateProfileRequest req = new UpdateProfileRequest();
        req.setPhotoShieldEnabled(true);
        req.setBio("Updated bio");

        assertDoesNotThrow(() -> userProfileService.updateProfile(20L, req));
        assertFalse(user.isPhotoShieldEnabled(), "Photo shield must remain false for non-entitled member without throwing 403");
        assertEquals("Updated bio", profile.getBio());
    }

    @Test
    @DisplayName("Interests are persisted to both profile and user entity join records")
    void testInterestsPersistedToUserAndUserProfile() {
        User user = new User("user@letsmeet.test", "hash");
        user.setId(30L);
        UserProfile profile = new UserProfile(user);

        when(userRepository.findById(30L)).thenReturn(Optional.of(user));
        when(profileRepository.findByUserId(30L)).thenReturn(Optional.of(profile));
        when(profileRepository.save(any(UserProfile.class))).thenAnswer(inv -> inv.getArgument(0));

        com.letsmeet.entity.Interest art = new com.letsmeet.entity.Interest("Art", "CULTURE");
        com.letsmeet.entity.Interest yoga = new com.letsmeet.entity.Interest("Yoga", "FITNESS");
        when(interestRepository.findByName("Art")).thenReturn(Optional.of(art));
        when(interestRepository.findByName("Yoga")).thenReturn(Optional.of(yoga));

        UpdateProfileRequest req = new UpdateProfileRequest();
        req.setInterests("Art, Yoga");

        userProfileService.updateProfile(30L, req);

        assertEquals("Art, Yoga", profile.getInterests());
        assertEquals(2, user.getInterests().size());
        verify(userRepository, atLeastOnce()).save(user);
    }
}
