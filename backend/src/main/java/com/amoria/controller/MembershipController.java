package com.amoria.controller;

import com.amoria.dto.request.SubscribeRequest;
import com.amoria.dto.response.ApiResponse;
import com.amoria.dto.response.SubscriptionResponse;
import com.amoria.entity.SubscriptionPlan;
import com.amoria.security.CustomUserDetails;
import com.amoria.service.MembershipService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/memberships")
@Tag(name = "Memberships", description = "Amoria membership tiers, benefits, and subscription management")
public class MembershipController {

    private final MembershipService membershipService;

    public MembershipController(MembershipService membershipService) {
        this.membershipService = membershipService;
    }

    @GetMapping("/plans")
    @Operation(summary = "Get all available Amoria membership plans and tier privileges")
    public ResponseEntity<ApiResponse<List<SubscriptionPlan>>> getPlans() {
        List<SubscriptionPlan> plans = membershipService.getPlans();
        return ResponseEntity.ok(ApiResponse.success(plans));
    }

    @GetMapping("/current")
    @Operation(summary = "Get current active membership and privileges for authenticated member")
    public ResponseEntity<ApiResponse<SubscriptionResponse>> getCurrentSubscription(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        SubscriptionResponse current = membershipService.getCurrentSubscription(userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success(current));
    }

    @PostMapping("/subscribe")
    @Operation(summary = "Subscribe or upgrade to an Amoria membership tier")
    public ResponseEntity<ApiResponse<SubscriptionResponse>> subscribe(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody SubscribeRequest request
    ) {
        SubscriptionResponse response = membershipService.subscribe(userDetails.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Membership successfully activated", response));
    }

    @PostMapping("/cancel")
    @Operation(summary = "Cancel active subscription at period end")
    public ResponseEntity<ApiResponse<Void>> cancelSubscription(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        membershipService.cancelSubscription(userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success("Subscription cancelled successfully."));
    }
}
