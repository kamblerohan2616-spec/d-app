package com.letsmeet.controller;

import com.letsmeet.dto.request.ConsentRecordRequest;
import com.letsmeet.dto.request.GrievanceSubmitRequest;
import com.letsmeet.dto.request.PrivacyRequestSubmitDto;
import com.letsmeet.dto.response.ApiResponse;
import com.letsmeet.dto.response.GrievanceTicketResponse;
import com.letsmeet.dto.response.LegalMetadataResponse;
import com.letsmeet.dto.response.PrivacyRequestResponse;
import com.letsmeet.entity.UserConsent;
import com.letsmeet.security.CustomUserDetails;
import com.letsmeet.service.LegalService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/legal")
@Tag(name = "Legal & Compliance", description = "Endpoints for statutory policy versions, consent auditing, IT Rules 2021 grievances, and DPDP Act 2023 requests")
public class LegalController {

    private final LegalService legalService;

    public LegalController(LegalService legalService) {
        this.legalService = legalService;
    }

    @GetMapping("/metadata")
    @Operation(summary = "Get official platform legal operator details, grievance contact, and policy versions")
    public ResponseEntity<ApiResponse<LegalMetadataResponse>> getLegalMetadata() {
        LegalMetadataResponse metadata = legalService.getLegalMetadata();
        return ResponseEntity.ok(ApiResponse.success(metadata));
    }

    @PostMapping("/consent")
    @Operation(summary = "Record affirmative consent for a policy version")
    public ResponseEntity<ApiResponse<Void>> recordConsent(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody ConsentRecordRequest request,
            HttpServletRequest servletRequest
    ) {
        String ip = servletRequest.getRemoteAddr();
        String userAgent = servletRequest.getHeader("User-Agent");
        legalService.recordConsent(userDetails.getId(), request, ip, userAgent);
        return ResponseEntity.ok(ApiResponse.success("Consent record saved."));
    }

    @GetMapping("/consents")
    @Operation(summary = "Get current member's consent history")
    public ResponseEntity<ApiResponse<List<UserConsent>>> getMyConsents(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        List<UserConsent> consents = legalService.getUserConsents(userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success(consents));
    }

    @PostMapping("/grievance")
    @Operation(summary = "Submit a statutory grievance complaint under Rule 3(2) of IT Intermediary Rules, 2021")
    public ResponseEntity<ApiResponse<GrievanceTicketResponse>> submitGrievance(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody GrievanceSubmitRequest request
    ) {
        Long userId = userDetails != null ? userDetails.getId() : null;
        GrievanceTicketResponse response = legalService.submitGrievance(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Grievance ticket registered. Rule 3(2) IT Rules 2021: Formal acknowledgment generated.", response));
    }

    @PostMapping("/privacy-request")
    @Operation(summary = "Submit a Data Principal privacy request under Section 12 of DPDP Act 2023")
    public ResponseEntity<ApiResponse<PrivacyRequestResponse>> submitPrivacyRequest(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody PrivacyRequestSubmitDto request
    ) {
        Long userId = userDetails != null ? userDetails.getId() : null;
        PrivacyRequestResponse response = legalService.submitPrivacyRequest(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Privacy request logged under DPDP Act framework.", response));
    }
}
