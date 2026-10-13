package com.letsmeet.controller;

import com.letsmeet.dto.request.CompatibilityQuestionnaireRequest;
import com.letsmeet.dto.response.ApiResponse;
import com.letsmeet.dto.response.CompatibilityQuestionnaireResponse;
import com.letsmeet.security.CustomUserDetails;
import com.letsmeet.service.CompatibilityQuestionnaireService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/compatibility/questionnaire")
@Tag(name = "Compatibility Questionnaire", description = "In-depth intentional dating questionnaire across 5 pillars")
public class CompatibilityQuestionnaireController {

    private final CompatibilityQuestionnaireService questionnaireService;

    public CompatibilityQuestionnaireController(CompatibilityQuestionnaireService questionnaireService) {
        this.questionnaireService = questionnaireService;
    }

    @GetMapping("/me")
    @Operation(summary = "Get my current questionnaire answers")
    public ResponseEntity<ApiResponse<CompatibilityQuestionnaireResponse>> getMyQuestionnaire(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        CompatibilityQuestionnaireResponse response = questionnaireService.getQuestionnaire(userDetails.getId())
                .orElse(null);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping("/me")
    @Operation(summary = "Save or update my questionnaire answers")
    public ResponseEntity<ApiResponse<CompatibilityQuestionnaireResponse>> saveMyQuestionnaire(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody CompatibilityQuestionnaireRequest request
    ) {
        CompatibilityQuestionnaireResponse saved = questionnaireService.saveOrUpdateQuestionnaire(userDetails.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Questionnaire updated and profile synchronized", saved));
    }

    @PutMapping("/me")
    @Operation(summary = "Update my questionnaire answers")
    public ResponseEntity<ApiResponse<CompatibilityQuestionnaireResponse>> updateMyQuestionnaire(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody CompatibilityQuestionnaireRequest request
    ) {
        CompatibilityQuestionnaireResponse saved = questionnaireService.saveOrUpdateQuestionnaire(userDetails.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Questionnaire updated and profile synchronized", saved));
    }
}