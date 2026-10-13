package com.letsmeet.controller;

import com.letsmeet.dto.request.MatchmakerCreateRequest;
import com.letsmeet.dto.response.ApiResponse;
import com.letsmeet.dto.response.MatchmakerRecommendationResponse;
import com.letsmeet.dto.response.MatchmakerRequestResponse;
import com.letsmeet.security.CustomUserDetails;
import com.letsmeet.service.MatchmakerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/matchmaker")
@Tag(name = "Matchmaker", description = "Human matchmaker introductions and personalized assistance")
public class MatchmakerController {

    private final MatchmakerService matchmakerService;

    public MatchmakerController(MatchmakerService matchmakerService) {
        this.matchmakerService = matchmakerService;
    }

    @GetMapping("/my-request")
    @Operation(summary = "Get current user matchmaker assistance request status")
    public ResponseEntity<ApiResponse<MatchmakerRequestResponse>> getMyRequest(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        MatchmakerRequestResponse res = matchmakerService.getMyRequest(userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success(res));
    }

    @PostMapping("/request")
    @Operation(summary = "Request personal human matchmaker assistance")
    public ResponseEntity<ApiResponse<MatchmakerRequestResponse>> requestAssistance(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody(required = false) MatchmakerCreateRequest request
    ) {
        MatchmakerRequestResponse res = matchmakerService.requestAssistance(userDetails.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Matchmaker assistance request submitted.", res));
    }

    @GetMapping("/my-recommendations")
    @Operation(summary = "Get curated matchmaker recommendations for the authenticated user")
    public ResponseEntity<ApiResponse<List<MatchmakerRecommendationResponse>>> getMyRecommendations(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        List<MatchmakerRecommendationResponse> list = matchmakerService.getMyRecommendations(userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @PostMapping("/recommendations/{id}/respond")
    @Operation(summary = "Respond to matchmaker recommendation (ACCEPT or DECLINE)")
    public ResponseEntity<ApiResponse<MatchmakerRecommendationResponse>> respondToRecommendation(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id,
            @RequestParam String action
    ) {
        MatchmakerRecommendationResponse res = matchmakerService.respondToRecommendation(userDetails.getId(), id, action);
        return ResponseEntity.ok(ApiResponse.success(res));
    }
}
