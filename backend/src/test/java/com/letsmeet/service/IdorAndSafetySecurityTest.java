package com.letsmeet.service;

import com.letsmeet.entity.Match;
import com.letsmeet.entity.User;
import com.letsmeet.entity.UserPhoto;
import com.letsmeet.entity.UserProfile;
import com.letsmeet.exception.ForbiddenException;
import com.letsmeet.repository.BlockRepository;
import com.letsmeet.repository.MatchRepository;
import com.letsmeet.repository.UserPhotoRepository;
import com.letsmeet.repository.UserPreferenceRepository;
import com.letsmeet.repository.UserProfileRepository;
import com.letsmeet.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class IdorAndSafetySecurityTest {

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
    private FileStorageService fileStorageService;
    @Mock
    private AuthService authService;
    @Mock
    private BlockRepository blockRepository;
    @Mock
    private MembershipEntitlementService entitlementService;

    @InjectMocks
    private UserProfileService profileService;

    private User ownerUser;
    private User attackerUser;
    private User matchedUser;
    private UserPhoto privatePhoto;

    @BeforeEach
    void setUp() {
        ownerUser = new User();
        ownerUser.setId(10L);
        ownerUser.setEmail("owner@letsmeet.test");

        attackerUser = new User();
        attackerUser.setId(99L);
        attackerUser.setEmail("attacker@letsmeet.test");

        matchedUser = new User();
        matchedUser.setId(20L);
        matchedUser.setEmail("matched@letsmeet.test");

        privatePhoto = new UserPhoto(ownerUser, "/api/profile/photos/view/secret-photo.jpg", false);
        privatePhoto.setId(500L);
        privatePhoto.setPrivate(true);
    }

    @Test
    void deletePhoto_AttackerIdor_ThrowsForbidden() {
        when(photoRepository.findById(500L)).thenReturn(Optional.of(privatePhoto));

        // Attacker (ID 99) tries to delete Owner's (ID 10) photo
        assertThrows(ForbiddenException.class, () -> profileService.deletePhoto(attackerUser.getId(), 500L));
        verify(photoRepository, never()).delete(any());
    }

    @Test
    void deletePhoto_Owner_Success() {
        when(photoRepository.findById(500L)).thenReturn(Optional.of(privatePhoto));

        profileService.deletePhoto(ownerUser.getId(), 500L);
        verify(photoRepository, times(1)).delete(privatePhoto);
    }

    @Test
    void setPrimaryPhoto_AttackerIdor_ThrowsForbidden() {
        when(photoRepository.findById(500L)).thenReturn(Optional.of(privatePhoto));

        assertThrows(ForbiddenException.class, () -> profileService.setPrimaryPhoto(attackerUser.getId(), 500L));
    }

    @Test
    void viewPhoto_PrivatePhotoByStranger_ThrowsForbidden() {
        when(photoRepository.findByFileName("secret-photo.jpg")).thenReturn(Optional.of(privatePhoto));
        when(matchRepository.findActiveMatchBetweenUsers(attackerUser.getId(), ownerUser.getId())).thenReturn(Optional.empty());

        assertThrows(ForbiddenException.class, () ->
                profileService.getPhotoResourceForViewing(attackerUser.getId(), "secret-photo.jpg"));
    }

    @Test
    void viewPhoto_PrivatePhotoByMutualMatch_Allowed() {
        when(photoRepository.findByFileName("secret-photo.jpg")).thenReturn(Optional.of(privatePhoto));
        Match activeMatch = new Match(ownerUser, matchedUser, 92);
        when(matchRepository.findActiveMatchBetweenUsers(matchedUser.getId(), ownerUser.getId())).thenReturn(Optional.of(activeMatch));
        when(fileStorageService.loadPhotoAsResource("secret-photo.jpg")).thenReturn(new ByteArrayResource(new byte[]{1, 2, 3}));

        Resource resource = profileService.getPhotoResourceForViewing(matchedUser.getId(), "secret-photo.jpg");
        assertNotNull(resource);
        verify(fileStorageService, times(1)).loadPhotoAsResource("secret-photo.jpg");
    }
}
