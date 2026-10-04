package com.amoria.controller;

import com.amoria.dto.response.ApiResponse;
import com.amoria.dto.response.DiscoveryProfileResponse;
import com.amoria.security.CustomUserDetails;
import com.amoria.service.DiscoveryService;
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
    @Operation(summary = "Get curated discovery candidate profiles ranked by 5-pillar compatibility")
    public ResponseEntity<ApiResponse<List<DiscoveryProfileResponse>>> getDiscoveryCandidates(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam(required = false) Integer minAge,
            @RequestParam(required = false) Integer maxAge,
            @RequestParam(required = false) String gender,
            @RequestParam(required = false) String intention
    ) {
        List<DiscoveryProfileResponse> candidates = discoveryService.getDiscoveryCandidates(
                userDetails.getId(),
                minAge,
                maxAge,
                gender,
                intention
        );
        return ResponseEntity.ok(ApiResponse.success(candidates));
    }
}
