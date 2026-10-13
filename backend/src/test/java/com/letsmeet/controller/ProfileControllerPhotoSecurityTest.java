package com.letsmeet.controller;

import com.letsmeet.security.CustomUserDetails;
import com.letsmeet.service.UserProfileService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class ProfileControllerPhotoSecurityTest {

    @Mock
    private UserProfileService profileService;

    @InjectMocks
    private ProfileController profileController;

    private CustomUserDetails authenticatedUser;

    @BeforeEach
    void setUp() {
        com.letsmeet.entity.User user = new com.letsmeet.entity.User("test@letsmeet.test", "hash");
        user.setId(10L);
        authenticatedUser = new CustomUserDetails(user);
    }

    @Test
    @DisplayName("viewPhoto: Private photo must return Cache-Control: private, no-store")
    void viewPhoto_PrivatePhoto_ReturnsPrivateNoStoreCacheHeader() {
        Resource mockResource = new ByteArrayResource(new byte[]{1, 2, 3});
        UserProfileService.PhotoViewResult privateResult =
                new UserProfileService.PhotoViewResult(mockResource, true);

        when(profileService.getPhotoForViewing(10L, "secret_selfie.jpg")).thenReturn(privateResult);

        ResponseEntity<Resource> response = profileController.viewPhoto(authenticatedUser, "secret_selfie.jpg");

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("private, no-store", response.getHeaders().getFirst(HttpHeaders.CACHE_CONTROL),
                "Private photos must NEVER be cached publicly; must enforce private, no-store");
    }

    @Test
    @DisplayName("viewPhoto: Public photo may return public cache header")
    void viewPhoto_PublicPhoto_ReturnsPublicCacheHeader() {
        Resource mockResource = new ByteArrayResource(new byte[]{1, 2, 3});
        UserProfileService.PhotoViewResult publicResult =
                new UserProfileService.PhotoViewResult(mockResource, false);

        when(profileService.getPhotoForViewing(10L, "public_avatar.jpg")).thenReturn(publicResult);

        ResponseEntity<Resource> response = profileController.viewPhoto(authenticatedUser, "public_avatar.jpg");

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("public, max-age=86400", response.getHeaders().getFirst(HttpHeaders.CACHE_CONTROL),
                "Public photos can use safe public caching");
    }

    @Test
    @DisplayName("uploadPhoto: Unauthenticated upload throws UnauthorizedException")
    void uploadPhoto_Unauthenticated_ThrowsUnauthorizedException() {
        org.springframework.web.multipart.MultipartFile mockFile = mock(org.springframework.web.multipart.MultipartFile.class);

        assertThrows(com.letsmeet.exception.UnauthorizedException.class, () ->
                profileController.uploadPhoto(null, mockFile, true, false)
        );
        verifyNoInteractions(profileService);
    }

    @Test
    @DisplayName("uploadPhoto: Authenticated upload delegates to profileService with caller user ID")
    void uploadPhoto_Authenticated_DelegatesToService() {
        org.springframework.web.multipart.MultipartFile mockFile = mock(org.springframework.web.multipart.MultipartFile.class);
        com.letsmeet.entity.UserPhoto mockPhoto = new com.letsmeet.entity.UserPhoto();
        mockPhoto.setPhotoUrl("/api/profile/photos/view/test.jpg");

        when(profileService.uploadPhoto(10L, mockFile, true, false)).thenReturn(mockPhoto);

        ResponseEntity<com.letsmeet.dto.response.ApiResponse<com.letsmeet.entity.UserPhoto>> response =
                profileController.uploadPhoto(authenticatedUser, mockFile, true, false);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue(response.getBody().isSuccess());
        verify(profileService).uploadPhoto(10L, mockFile, true, false);
    }
}
