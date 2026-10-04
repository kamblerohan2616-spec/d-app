package com.amoria.controller;

import com.amoria.dto.response.ApiResponse;
import com.amoria.security.CustomUserDetails;
import com.amoria.service.InteractionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/interactions")
@Tag(name = "Interactions", description = "Intentional likes, passes, and connection expressions")
public class InteractionController {

    private final InteractionService interactionService;

    public InteractionController(InteractionService interactionService) {
        this.interactionService = interactionService;
    }

    @PostMapping("/{userId}/like")
    @Operation(summary = "Express intentional interest in a candidate; detects mutual matches")
    public ResponseEntity<ApiResponse<InteractionService.InteractionResult>> likeUser(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long userId,
            @RequestBody(required = false) Map<String, String> body
    ) {
        String note = body != null ? body.get("note") : null;
        InteractionService.InteractionResult result = interactionService.likeUser(userDetails.getId(), userId, note);
        String msg = result.isMatch() ? "It's a Mutual Match! You are now connected." : "Interest expressed successfully.";
        return ResponseEntity.ok(ApiResponse.success(msg, result));
    }

    @PostMapping("/{userId}/pass")
    @Operation(summary = "Pass on candidate profile")
    public ResponseEntity<ApiResponse<Void>> passUser(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long userId
    ) {
        interactionService.passUser(userDetails.getId(), userId);
        return ResponseEntity.ok(ApiResponse.success("Profile passed"));
    }

    @DeleteMapping("/{userId}/like")
    @Operation(summary = "Withdraw interest in candidate profile")
    public ResponseEntity<ApiResponse<Void>> unlikeUser(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long userId
    ) {
        interactionService.unlikeUser(userDetails.getId(), userId);
        return ResponseEntity.ok(ApiResponse.success("Interest removed"));
    }
}
