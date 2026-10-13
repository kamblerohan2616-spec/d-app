package com.letsmeet.controller;

import com.letsmeet.dto.response.ApiResponse;
import com.letsmeet.entity.UserProfile;
import com.letsmeet.exception.ResourceNotFoundException;
import com.letsmeet.repository.UserProfileRepository;
import com.letsmeet.repository.BlockRepository;
import com.letsmeet.entity.enums.UserStatus;
import com.letsmeet.exception.ForbiddenException;
import com.letsmeet.security.CustomUserDetails;
import com.letsmeet.service.CompatibilityService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/compatibility")
@Tag(name = "Compatibility", description = "Five-pillar compatibility engine for intentional matching")
public class CompatibilityController {

    private final CompatibilityService compatibilityService;
    private final UserProfileRepository profileRepository;
    private final BlockRepository blockRepository;

    public CompatibilityController(CompatibilityService compatibilityService,
                                   UserProfileRepository profileRepository,
                                   BlockRepository blockRepository) {
        this.compatibilityService = compatibilityService;
        this.profileRepository = profileRepository;
        this.blockRepository = blockRepository;
    }

    @GetMapping("/{targetUserId}")
    @Operation(summary = "Calculate compatibility score between current user and a target profile")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getCompatibility(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long targetUserId
    ) {
        UserProfile myProfile = profileRepository.findByUserId(userDetails.getId())
                .orElse(null);

        if (blockRepository.isBlocked(userDetails.getId(), targetUserId) ||
            blockRepository.isBlocked(targetUserId, userDetails.getId())) {
            throw new ForbiddenException("Cannot evaluate compatibility with this member.");
        }

        UserProfile theirProfile = profileRepository.findByUserId(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found for user " + targetUserId));

        if (theirProfile.getUser() == null ||
            Boolean.TRUE.equals(theirProfile.getUser().isDeleted()) ||
            theirProfile.getUser().getStatus() != UserStatus.ACTIVE) {
            throw new ResourceNotFoundException("Profile not available.");
        }

        
        if (theirProfile.getUser() != null && Boolean.TRUE.equals(theirProfile.getUser().getIsIncognito()) && !userDetails.getId().equals(targetUserId)) {
            throw new ResourceNotFoundException("Profile not available.");
        }
        CompatibilityService.CompatibilityResult result =
                compatibilityService.calculateCompatibility(myProfile, theirProfile);

        Map<String, Object> response = new HashMap<>();
        response.put("score", result.getScore());
        response.put("overallScore", result.getScore());
        response.put("relationshipIntentions", result.getRelationshipIntentions());
        response.put("coreValuesFamily", result.getCoreValuesFamily());
        response.put("lifestyle", result.getLifestyle());
        response.put("interests", result.getInterests());
        response.put("proximity", result.getProximity());
        response.put("whyConnect", result.getWhyConnect());
        response.put("distanceKm", result.getDistanceKm());
        response.put("label", scoreLabel(result.getScore()));

        return ResponseEntity.ok(ApiResponse.success(response));
    }

    private String scoreLabel(Integer score) {
        if (score == null) return "Compatibility Unavailable";
        if (score >= 85) return "Exceptional Match";
        if (score >= 70) return "Strong Compatibility";
        if (score >= 55) return "Good Potential";
        if (score >= 40) return "Explore Together";
        return "New Connection";
    }
}
