package com.letsmeet.controller;

import com.letsmeet.dto.request.UpdatePreferenceRequest;
import com.letsmeet.dto.request.UpdateProfileRequest;
import com.letsmeet.dto.response.ApiResponse;
import com.letsmeet.dto.response.UserProfileResponse;
import com.letsmeet.entity.UserPhoto;
import com.letsmeet.security.CustomUserDetails;
import com.letsmeet.service.UserProfileService;
import com.letsmeet.service.ProfileVisitService;
import com.letsmeet.exception.UnauthorizedException;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/profile")
@Tag(name = "Profile", description = "Member profile, photos, and intentional dating preferences")
public class ProfileController {

    private final UserProfileService profileService;
    private final ProfileVisitService profileVisitService;

    @Autowired
    public ProfileController(UserProfileService profileService, ProfileVisitService profileVisitService) {
        this.profileService = profileService;
        this.profileVisitService = profileVisitService;
    }

    public ProfileController(UserProfileService profileService) {
        this(profileService, null);
    }

    @GetMapping("/me")
    @Operation(summary = "Get full profile of current authenticated member")
    public ResponseEntity<ApiResponse<UserProfileResponse>> getMyProfile(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        UserProfileResponse profile = profileService.getProfile(userDetails.getId(), userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success(profile));
    }

    @PutMapping("/me")
    @Operation(summary = "Update personal dossier, values, lifestyle, and intentions")
    public ResponseEntity<ApiResponse<UserProfileResponse>> updateMyProfile(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody UpdateProfileRequest request
    ) {
        UserProfileResponse updated = profileService.updateProfile(userDetails.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", updated));
    }
    @DeleteMapping("/me")
    @Operation(summary = "Self-service account deletion and session revocation")
    public ResponseEntity<ApiResponse<Void>> deleteMyAccount(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        profileService.deleteAccount(userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success("Account deleted successfully."));
    }

    @GetMapping("/{id}")
    @Operation(summary = "View public dossier of a member with photo shield enforcement")
    public ResponseEntity<ApiResponse<UserProfileResponse>> getProfileById(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id
    ) {
        Long viewerId = userDetails != null ? userDetails.getId() : null;
        if (viewerId != null && !viewerId.equals(id) && profileVisitService != null) {
            profileVisitService.recordVisit(viewerId, id);
        }
        UserProfileResponse profile = profileService.getProfile(viewerId, id);
        return ResponseEntity.ok(ApiResponse.success(profile));
    }

    @PutMapping("/preferences")
    @Operation(summary = "Update intentional partner criteria and matching preferences")
    public ResponseEntity<ApiResponse<UserProfileResponse>> updatePreferences(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody UpdatePreferenceRequest request
    ) {
        UserProfileResponse updated = profileService.updatePreferences(userDetails.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Partner preferences updated", updated));
    }

    @PostMapping(value = "/photos/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload photo via multipart form-data to member profile")
    public ResponseEntity<ApiResponse<UserPhoto>> uploadPhoto(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam("file") MultipartFile file,
            @RequestParam(defaultValue = "false") boolean isPrimary,
            @RequestParam(defaultValue = "false") boolean isPrivate
    ) {
        if (userDetails == null) {
            throw new UnauthorizedException("Authentication required to upload photos.");
        }
        UserPhoto photo = profileService.uploadPhoto(userDetails.getId(), file, isPrimary, isPrivate);
        return ResponseEntity.ok(ApiResponse.success("Photo uploaded to gallery", photo));
    }

    @PostMapping("/photos")
    @Operation(summary = "Add photo to member profile gallery (supports URL or multipart)")
    public ResponseEntity<ApiResponse<UserPhoto>> addPhoto(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody Map<String, Object> photoData
    ) {
        String photoUrl = (String) photoData.get("photoUrl");
        boolean isPrimary = Boolean.TRUE.equals(photoData.get("isPrimary"));
        boolean isPrivate = Boolean.TRUE.equals(photoData.get("isPrivate"));

        UserPhoto photo = profileService.addPhotoUrl(userDetails.getId(), photoUrl, isPrimary, isPrivate);
        return ResponseEntity.ok(ApiResponse.success("Photo added to gallery", photo));
    }

    @GetMapping("/photos/view/{fileName:.+}")
    @Operation(summary = "Serve photo resource with Photo Shield authorization check")
    public ResponseEntity<Resource> viewPhoto(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String fileName
    ) {
        Long viewerId = userDetails != null ? userDetails.getId() : null;
        UserProfileService.PhotoViewResult result = profileService.getPhotoForViewing(viewerId, fileName);

        MediaType mediaType = MediaType.IMAGE_JPEG;
        if (fileName.toLowerCase().endsWith(".png")) {
            mediaType = MediaType.IMAGE_PNG;
        } else if (fileName.toLowerCase().endsWith(".webp")) {
            mediaType = MediaType.parseMediaType("image/webp");
        }

        String cacheControl = result.isPrivate() ? "private, no-store" : "public, max-age=86400";

        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(HttpHeaders.CACHE_CONTROL, cacheControl)
                .body(result.getResource());
    }

    @DeleteMapping("/photos/{photoId}")
    @Operation(summary = "Delete photo from member gallery with strict IDOR ownership check")
    public ResponseEntity<ApiResponse<Void>> deletePhoto(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long photoId
    ) {
        profileService.deletePhoto(userDetails.getId(), photoId);
        return ResponseEntity.ok(ApiResponse.success("Photo removed"));
    }

    @PutMapping("/photos/{photoId}/primary")
    @Operation(summary = "Set photo as primary profile avatar with ownership check")
    public ResponseEntity<ApiResponse<Void>> setPrimaryPhoto(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long photoId
    ) {
        profileService.setPrimaryPhoto(userDetails.getId(), photoId);
        return ResponseEntity.ok(ApiResponse.success("Primary photo updated"));
    }
}
