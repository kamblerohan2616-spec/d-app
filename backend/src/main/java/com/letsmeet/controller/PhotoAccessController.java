package com.letsmeet.controller;

import com.letsmeet.dto.response.ApiResponse;
import com.letsmeet.entity.PhotoAccessRequest;
import com.letsmeet.security.CustomUserDetails;
import com.letsmeet.service.PhotoAccessService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/photos/access")
@Tag(name = "Photo Access", description = "Private gallery access requests and permissions")
public class PhotoAccessController {

    private final PhotoAccessService photoAccessService;

    public PhotoAccessController(PhotoAccessService photoAccessService) {
        this.photoAccessService = photoAccessService;
    }

    @PostMapping("/request/{targetUserId}")
    @Operation(summary = "Request access to view a member's private gallery")
    public ResponseEntity<ApiResponse<PhotoAccessRequest>> requestAccess(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long targetUserId
    ) {
        PhotoAccessRequest req = photoAccessService.requestAccess(userDetails.getId(), targetUserId);
        return ResponseEntity.ok(ApiResponse.success("Private access requested", req));
    }

    @PutMapping("/{requestId}/respond")
    @Operation(summary = "Approve, reject, or revoke private photo access")
    public ResponseEntity<ApiResponse<PhotoAccessRequest>> respondToRequest(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long requestId,
            @RequestBody Map<String, String> body
    ) {
        String status = body.get("status");
        PhotoAccessRequest updated = photoAccessService.respondToRequest(userDetails.getId(), requestId, status);
        return ResponseEntity.ok(ApiResponse.success("Status updated", updated));
    }

    @GetMapping("/received")
    @Operation(summary = "List private photo access requests received for my gallery")
    public ResponseEntity<ApiResponse<List<PhotoAccessRequest>>> getReceivedRequests(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        List<PhotoAccessRequest> list = photoAccessService.getReceivedRequests(userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @GetMapping("/sent")
    @Operation(summary = "List private photo access requests sent by me")
    public ResponseEntity<ApiResponse<List<PhotoAccessRequest>>> getSentRequests(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        List<PhotoAccessRequest> list = photoAccessService.getSentRequests(userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @GetMapping("/check/{targetUserId}")
    @Operation(summary = "Check if current user has approved access to target gallery")
    public ResponseEntity<ApiResponse<Map<String, Boolean>>> checkAccess(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long targetUserId
    ) {
        boolean hasAccess = photoAccessService.hasApprovedAccess(userDetails.getId(), targetUserId);
        return ResponseEntity.ok(ApiResponse.success(Map.of("hasAccess", hasAccess)));
    }
}