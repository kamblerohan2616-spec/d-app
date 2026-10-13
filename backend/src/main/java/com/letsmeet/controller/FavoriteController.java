package com.letsmeet.controller;

import com.letsmeet.dto.response.ApiResponse;
import com.letsmeet.dto.response.UserProfileResponse;
import com.letsmeet.security.CustomUserDetails;
import com.letsmeet.service.FavoriteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/favorites")
@Tag(name = "Favorites", description = "Member favorites management")
public class FavoriteController {

    private final FavoriteService favoriteService;

    public FavoriteController(FavoriteService favoriteService) {
        this.favoriteService = favoriteService;
    }

    @PostMapping("/{targetUserId}")
    @Operation(summary = "Add member to favorites")
    public ResponseEntity<ApiResponse<Void>> addFavorite(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long targetUserId
    ) {
        favoriteService.addFavorite(userDetails.getId(), targetUserId);
        return ResponseEntity.ok(ApiResponse.success("Added to favorites"));
    }

    @DeleteMapping("/{targetUserId}")
    @Operation(summary = "Remove member from favorites")
    public ResponseEntity<ApiResponse<Void>> removeFavorite(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long targetUserId
    ) {
        favoriteService.removeFavorite(userDetails.getId(), targetUserId);
        return ResponseEntity.ok(ApiResponse.success("Removed from favorites"));
    }

    @GetMapping("/check/{targetUserId}")
    @Operation(summary = "Check if member is in favorites")
    public ResponseEntity<ApiResponse<Map<String, Boolean>>> checkFavorite(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long targetUserId
    ) {
        boolean isFav = favoriteService.isFavorite(userDetails.getId(), targetUserId);
        return ResponseEntity.ok(ApiResponse.success(Map.of("isFavorite", isFav)));
    }

    @GetMapping
    @Operation(summary = "Get paginated list of favorited member profiles")
    public ResponseEntity<ApiResponse<Page<UserProfileResponse>>> getFavorites(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        Page<UserProfileResponse> favorites = favoriteService.getFavorites(userDetails.getId(), pageable);
        return ResponseEntity.ok(ApiResponse.success(favorites));
    }
}