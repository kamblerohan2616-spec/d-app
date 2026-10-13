package com.letsmeet.controller;

import com.letsmeet.dto.request.DateFeedbackRequest;
import com.letsmeet.dto.request.ProposeDateRequest;
import com.letsmeet.dto.request.RespondDateRequest;
import com.letsmeet.dto.response.ApiResponse;
import com.letsmeet.dto.response.DatePlanResponse;
import com.letsmeet.security.CustomUserDetails;
import com.letsmeet.service.DatePlanService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/dates")
@Tag(name = "Date Planner", description = "First date scheduling, confirmation, and post-date feedback")
public class DatePlanController {

    private final DatePlanService datePlanService;

    public DatePlanController(DatePlanService datePlanService) {
        this.datePlanService = datePlanService;
    }

    @PostMapping("/propose")
    @Operation(summary = "Propose a first date to a mutual match")
    public ResponseEntity<ApiResponse<DatePlanResponse>> proposeDate(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody ProposeDateRequest request
    ) {
        DatePlanResponse response = datePlanService.proposeDate(userDetails.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Date invitation sent", response));
    }

    @RequestMapping(value = "/{id}/respond", method = {RequestMethod.PUT, RequestMethod.POST})
    @Operation(summary = "Accept, decline, or suggest rescheduling for a date")
    public ResponseEntity<ApiResponse<DatePlanResponse>> respondToDate(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id,
            @RequestBody RespondDateRequest request
    ) {
        DatePlanResponse response = datePlanService.respondToDate(userDetails.getId(), id, request);
        return ResponseEntity.ok(ApiResponse.success("Date status updated", response));
    }

    @RequestMapping(value = "/{id}/cancel", method = {RequestMethod.PUT, RequestMethod.POST})
    @Operation(summary = "Cancel a scheduled date")
    public ResponseEntity<ApiResponse<DatePlanResponse>> cancelDate(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id
    ) {
        DatePlanResponse response = datePlanService.cancelDate(userDetails.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("Date cancelled", response));
    }

    @RequestMapping(value = "/{id}/complete", method = {RequestMethod.PUT, RequestMethod.POST})
    @Operation(summary = "Mark date as completed")
    public ResponseEntity<ApiResponse<DatePlanResponse>> completeDate(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id
    ) {
        DatePlanResponse response = datePlanService.completeDate(userDetails.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("Date marked as completed", response));
    }

    @PostMapping("/{id}/feedback")
    @Operation(summary = "Submit private post-date feedback")
    public ResponseEntity<ApiResponse<DatePlanResponse>> submitFeedback(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id,
            @RequestBody DateFeedbackRequest request
    ) {
        DatePlanResponse response = datePlanService.submitFeedback(userDetails.getId(), id, request);
        return ResponseEntity.ok(ApiResponse.success("Private feedback saved", response));
    }

    @GetMapping({"/my-dates", "/my"})
    @Operation(summary = "Get all scheduled dates for current member")
    public ResponseEntity<ApiResponse<List<DatePlanResponse>>> getMyDates(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        List<DatePlanResponse> list = datePlanService.getMyDates(userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @GetMapping("/match/{matchId}")
    @Operation(summary = "Get the latest date plan for a specific match")
    public ResponseEntity<ApiResponse<DatePlanResponse>> getDateForMatch(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long matchId
    ) {
        DatePlanResponse plan = datePlanService.getLatestDateForMatch(userDetails.getId(), matchId);
        return ResponseEntity.ok(ApiResponse.success(plan));
    }
}