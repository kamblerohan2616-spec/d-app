package com.letsmeet.controller;

import com.letsmeet.dto.response.ApiResponse;
import com.letsmeet.entity.NotificationPreference;
import com.letsmeet.security.CustomUserDetails;
import com.letsmeet.service.NotificationPreferenceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/notifications/preferences")
@Tag(name = "Notification Preferences", description = "Member notification channels and alert preferences")
public class NotificationPreferenceController {

    private final NotificationPreferenceService preferenceService;

    public NotificationPreferenceController(NotificationPreferenceService preferenceService) {
        this.preferenceService = preferenceService;
    }

    @GetMapping
    @Operation(summary = "Get notification preferences for authenticated member")
    public ResponseEntity<ApiResponse<NotificationPreference>> getPreferences(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        NotificationPreference pref = preferenceService.getPreferences(userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success(pref));
    }

    @PutMapping
    @Operation(summary = "Update notification preferences")
    public ResponseEntity<ApiResponse<NotificationPreference>> updatePreferences(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody NotificationPreference update
    ) {
        NotificationPreference saved = preferenceService.updatePreferences(userDetails.getId(), update);
        return ResponseEntity.ok(ApiResponse.success("Notification preferences updated", saved));
    }
}