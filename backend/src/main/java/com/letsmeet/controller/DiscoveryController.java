package com.letsmeet.controller;

import com.letsmeet.dto.response.ApiResponse;
import com.letsmeet.dto.response.DiscoveryProfileResponse;
import com.letsmeet.security.CustomUserDetails;
import com.letsmeet.service.DiscoveryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/discovery")
@Tag(name = "Discovery", description = "Compatibility-driven partner discovery and curation")
public class DiscoveryController {

    private final DiscoveryService discoveryService;

    public DiscoveryController(DiscoveryService discoveryService) {
        this.discoveryService = discoveryService;
    }

    @GetMapping
    @Operation(summary = "Get curated discovery candidate profiles ranked by 5-pillar compatibility and filters")
    public ResponseEntity<ApiResponse<List<DiscoveryProfileResponse>>> getDiscoveryCandidates(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam(required = false) Integer minAge,
            @RequestParam(required = false) Integer maxAge,
            @RequestParam(required = false) String gender,
            @RequestParam(required = false) String intention,
            @RequestParam(required = false) String maritalStatus,
            @RequestParam(required = false) String childrenStatus,
            @RequestParam(required = false) String wantsChildren,
            @RequestParam(required = false) String remarriageTimeline,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String state,
            @RequestParam(required = false) String country,
            @RequestParam(required = false) Integer distanceKm,
            @RequestParam(required = false) String smoking,
            @RequestParam(required = false) String drinking,
            @RequestParam(required = false) String religion,
            @RequestParam(required = false) String community,
            @RequestParam(required = false) String motherTongue,
            @RequestParam(required = false) String education,
            @RequestParam(required = false) String section,
            @RequestParam(required = false, defaultValue = "true") Boolean allProfiles,
            @RequestParam(required = false) Boolean includeInteracted
    ) {
        boolean effectiveAllProfiles = allProfiles == null || allProfiles;
        boolean effectiveIncludeInteracted = includeInteracted != null ? includeInteracted : effectiveAllProfiles;
        List<DiscoveryProfileResponse> candidates = discoveryService.getDiscoveryCandidatesFiltered(
                userDetails.getId(),
                minAge,
                maxAge,
                gender,
                intention,
                maritalStatus,
                childrenStatus,
                wantsChildren,
                remarriageTimeline,
                city,
                state,
                country,
                distanceKm,
                smoking,
                drinking,
                religion,
                community,
                motherTongue,
                education,
                section,
                effectiveAllProfiles,
                effectiveIncludeInteracted
        );
        return ResponseEntity.ok(ApiResponse.success(candidates));
    }
}
