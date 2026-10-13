package com.letsmeet.controller;

import com.letsmeet.dto.request.BoostRequest;
import com.letsmeet.dto.response.ApiResponse;
import com.letsmeet.dto.response.BoostResponse;
import com.letsmeet.security.CustomUserDetails;
import com.letsmeet.service.BoostService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/boosts")
@Tag(name = "Profile Boosts", description = "Member visibility and discovery ranking boost endpoints")
public class BoostController {

    private final BoostService boostService;

    public BoostController(BoostService boostService) {
        this.boostService = boostService;
    }

    @PostMapping
    @Operation(summary = "Apply a visibility boost to member profile")
    public ResponseEntity<ApiResponse<BoostResponse>> applyBoost(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody(required = false) BoostRequest request
    ) {
        BoostRequest req = request != null ? request : new BoostRequest("STANDARD", 24);
        BoostResponse response = boostService.applyBoost(userDetails.getId(), req);
        return ResponseEntity.ok(ApiResponse.success("Profile boost activated successfully", response));
    }

    @GetMapping
    @Operation(summary = "Get active visibility boosts for authenticated member")
    public ResponseEntity<ApiResponse<List<BoostResponse>>> getMyBoosts(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        List<BoostResponse> boosts = boostService.getActiveBoosts(userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success(boosts));
    }
}
