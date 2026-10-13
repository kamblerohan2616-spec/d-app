package com.letsmeet.controller;

import com.letsmeet.dto.response.ApiResponse;
import com.letsmeet.dto.response.ProfileCoachResponse;
import com.letsmeet.security.CustomUserDetails;
import com.letsmeet.service.ProfileCoachService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping({"/api/profile/coach", "/api/profile-coach/evaluate"})
@Tag(name = "Profile Coach", description = "Deterministic profile completeness and coaching engine")
public class ProfileCoachController {

    private final ProfileCoachService profileCoachService;

    public ProfileCoachController(ProfileCoachService profileCoachService) {
        this.profileCoachService = profileCoachService;
    }

    @GetMapping({"", "/evaluate"})
    @Operation(summary = "Get profile evaluation, completeness breakdown, and coaching recommendations")
    public ResponseEntity<ApiResponse<ProfileCoachResponse>> getProfileCoaching(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        ProfileCoachResponse response = profileCoachService.evaluateProfile(userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success(response));
    }
}
