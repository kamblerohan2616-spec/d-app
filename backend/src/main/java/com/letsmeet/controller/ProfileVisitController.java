package com.letsmeet.controller;

import com.letsmeet.dto.response.ApiResponse;
import com.letsmeet.dto.response.ProfileVisitorResponse;
import com.letsmeet.security.CustomUserDetails;
import com.letsmeet.service.ProfileVisitService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping({"/api/visitors", "/api/profile/visitors"})
@Tag(name = "Visitors", description = "Member profile visitors tracking and visibility")
public class ProfileVisitController {

    private final ProfileVisitService profileVisitService;

    public ProfileVisitController(ProfileVisitService profileVisitService) {
        this.profileVisitService = profileVisitService;
    }

    @PostMapping("/{visitedUserId}")
    @Operation(summary = "Record a profile visit")
    public ResponseEntity<ApiResponse<Void>> recordVisit(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long visitedUserId
    ) {
        if (userDetails != null) {
            profileVisitService.recordVisit(userDetails.getId(), visitedUserId);
        }
        return ResponseEntity.ok(ApiResponse.success("Visit recorded"));
    }

    @GetMapping
    @Operation(summary = "Get paginated list of members who viewed my profile")
    public ResponseEntity<ApiResponse<Page<ProfileVisitorResponse>>> getMyVisitors(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PageableDefault(size = 20, sort = "visitedAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        Page<ProfileVisitorResponse> visitors = profileVisitService.getVisitors(userDetails.getId(), pageable);
        return ResponseEntity.ok(ApiResponse.success(visitors));
    }
}