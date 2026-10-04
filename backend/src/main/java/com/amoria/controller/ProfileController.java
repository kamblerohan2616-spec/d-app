package com.amoria.controller;

import com.amoria.dto.request.UpdatePreferenceRequest;
import com.amoria.dto.request.UpdateProfileRequest;
import com.amoria.dto.response.ApiResponse;
import com.amoria.dto.response.UserProfileResponse;
import com.amoria.entity.UserPhoto;
import com.amoria.security.CustomUserDetails;
import com.amoria.service.UserProfileService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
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

import java.util.Map;

@RestController
@RequestMapping("/api/profile")
@Tag(name = "Profile", description = "Member profile, photos, and intentional dating preferences")
public class ProfileController {

    private final UserProfileService profileService;

    public ProfileController(UserProfileService profileService) {
        this.profileService = profileService;
    }

    @GetMapping("/me")
    @Operation(summary = "Get full profile of current authenticated member")
    public ResponseEntity<ApiResponse<UserProfileResponse>> getMyProfile(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        UserProfileResponse profile = profileService.getProfile(userDetails.getId());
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

    @GetMapping("/{id}")
    @Operation(summary = "View public dossier of a member by user ID")
    public ResponseEntity<ApiResponse<UserProfileResponse>> getProfileById(
            @PathVariable Long id
    ) {
        UserProfileResponse profile = profileService.getProfile(id);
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

    @PostMapping("/photos")
    @Operation(summary = "Add photo to member profile gallery")
    public ResponseEntity<ApiResponse<UserPhoto>> addPhoto(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody Map<String, Object> photoData
    ) {
        String photoUrl = (String) photoData.get("photoUrl");
        boolean isPrimary = Boolean.TRUE.equals(photoData.get("isPrimary"));
        boolean isPrivate = Boolean.TRUE.equals(photoData.get("isPrivate"));

        UserPhoto photo = profileService.addPhoto(userDetails.getId(), photoUrl, isPrimary, isPrivate);
        return ResponseEntity.ok(ApiResponse.success("Photo added to gallery", photo));
    }

    @DeleteMapping("/photos/{photoId}")
    @Operation(summary = "Delete photo from member gallery")
    public ResponseEntity<ApiResponse<Void>> deletePhoto(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long photoId
    ) {
        profileService.deletePhoto(userDetails.getId(), photoId);
        return ResponseEntity.ok(ApiResponse.success("Photo removed"));
    }

    @PutMapping("/photos/{photoId}/primary")
    @Operation(summary = "Set photo as primary profile avatar")
    public ResponseEntity<ApiResponse<Void>> setPrimaryPhoto(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long photoId
    ) {
        profileService.setPrimaryPhoto(userDetails.getId(), photoId);
        return ResponseEntity.ok(ApiResponse.success("Primary photo updated"));
    }
}
