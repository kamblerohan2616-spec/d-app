package com.letsmeet.controller;

import com.letsmeet.dto.request.ReportRequest;
import com.letsmeet.dto.request.VerificationSubmitRequest;
import com.letsmeet.dto.response.ApiResponse;
import com.letsmeet.dto.response.SafetyBlockedUserResponse;
import com.letsmeet.security.CustomUserDetails;
import com.letsmeet.service.SafetyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/safety")
@Tag(name = "Safety & Trust", description = "Member protection, reporting, blocking, and identity verification")
public class SafetyController {

    private final SafetyService safetyService;

    public SafetyController(SafetyService safetyService) {
        this.safetyService = safetyService;
    }

    @PostMapping("/block/{userId}")
    @Operation(summary = "Block member to prevent interactions, visibility, and messaging")
    public ResponseEntity<ApiResponse<Void>> blockUser(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long userId,
            @RequestBody(required = false) Map<String, String> body,
            @RequestParam(required = false) String reason
    ) {
        String effectiveReason = (body != null && body.containsKey("reason")) ? body.get("reason") : (reason != null ? reason : "Member preference");
        safetyService.blockUser(userDetails.getId(), userId, effectiveReason);
        return ResponseEntity.ok(ApiResponse.success("Member has been blocked successfully."));
    }

    @DeleteMapping("/block/{userId}")
    @Operation(summary = "Unblock a previously blocked member")
    public ResponseEntity<ApiResponse<Void>> unblockUser(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long userId
    ) {
        safetyService.unblockUser(userDetails.getId(), userId);
        return ResponseEntity.ok(ApiResponse.success("Member unblocked."));
    }

    @GetMapping("/blocked")
    @Operation(summary = "Get list of all blocked members for authenticated user")
    public ResponseEntity<ApiResponse<List<SafetyBlockedUserResponse>>> getBlockedUsers(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        List<SafetyBlockedUserResponse> list = safetyService.getBlockedUsers(userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @PostMapping("/report")
    @Operation(summary = "Confidential report submission against a member for safety review")
    public ResponseEntity<ApiResponse<Void>> reportUser(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody ReportRequest request
    ) {
        safetyService.reportUser(userDetails.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Report submitted discreetly to Trust & Safety team."));
    }

    @PostMapping("/verify")
    @Operation(summary = "Submit identity or photo document for Trust Badge verification")
    public ResponseEntity<ApiResponse<Void>> submitVerification(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody VerificationSubmitRequest request
    ) {
        safetyService.submitVerification(userDetails.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Verification documents submitted for review."));
    }

    @GetMapping("/verification-status")
    @Operation(summary = "Get member's current verification and Trust Badge status")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getVerificationStatus(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        Map<String, Object> status = safetyService.getVerificationStatus(userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success(status));
    }
}
