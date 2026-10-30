package com.letsmeet.controller;

import com.letsmeet.dto.response.ApiResponse;
import com.letsmeet.dto.response.MatchResponse;
import com.letsmeet.security.CustomUserDetails;
import com.letsmeet.service.MatchService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/matches")
@Tag(name = "Matches", description = "Mutual connections and compatibility dossiers")
public class MatchController {

    private final MatchService matchService;

    public MatchController(MatchService matchService) {
        this.matchService = matchService;
    }

    @GetMapping
    @Operation(summary = "Get list of active connections for authenticated member")
    public ResponseEntity<ApiResponse<List<MatchResponse>>> getMyMatches(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return ResponseEntity.ok(ApiResponse.success(java.util.Collections.emptyList()));
    }

    @GetMapping("/{matchId}")
    @Operation(summary = "Get single match dossier with conversation authorization check")
    public ResponseEntity<ApiResponse<MatchResponse>> getMatchById(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long matchId
    ) {
        MatchResponse match = matchService.getMatchById(userDetails.getId(), matchId);
        return ResponseEntity.ok(ApiResponse.success(match));
    }
}
