package com.letsmeet.controller;

import com.letsmeet.dto.request.SpecialInterestRequest;
import com.letsmeet.dto.response.ApiResponse;
import com.letsmeet.security.CustomUserDetails;
import com.letsmeet.service.InteractionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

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

    @PostMapping("/{userId}/special-interest")
    @Operation(summary = "Send an intentional special interest note to a candidate")
    public ResponseEntity<ApiResponse<InteractionService.InteractionResult>> sendSpecialInterest(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long userId,
            @Valid @RequestBody SpecialInterestRequest request
    ) {
        String note = request != null ? request.getNote() : null;
        InteractionService.InteractionResult result = interactionService.likeUser(userDetails.getId(), userId, note);
        String msg = result.isMatch() ? "It's a Mutual Match! You are now connected." : "Special note delivered.";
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
