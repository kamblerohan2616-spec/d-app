package com.letsmeet.controller;

import com.letsmeet.dto.response.ApiResponse;
import com.letsmeet.dto.response.DailyIntroductionResponse;
import com.letsmeet.security.CustomUserDetails;
import com.letsmeet.service.DailyIntroductionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@Tag(name = "Daily Introductions", description = "Deterministic daily curated partner introductions")
public class DailyIntroductionController {

    private final DailyIntroductionService dailyIntroductionService;

    public DailyIntroductionController(DailyIntroductionService dailyIntroductionService) {
        this.dailyIntroductionService = dailyIntroductionService;
    }

    @GetMapping({"/api/discover/daily", "/api/discovery/daily"})
    @Operation(summary = "Get persistent daily curated partner introductions")
    public ResponseEntity<ApiResponse<List<DailyIntroductionResponse>>> getDailyIntroductions(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        List<DailyIntroductionResponse> list = dailyIntroductionService.getDailyIntroductions(userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success(list));
    }
}