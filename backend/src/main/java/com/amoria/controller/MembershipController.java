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

import com.amoria.dto.response.PaymentResponse;
import com.amoria.service.PaymentService;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.Map;

@RestController
@RequestMapping("/api/memberships")
@Tag(name = "Memberships", description = "Amoria membership tiers, benefits, and subscription management")
public class MembershipController {

    private final MembershipService membershipService;
    private final PaymentService paymentService;

    public MembershipController(MembershipService membershipService, PaymentService paymentService) {
        this.membershipService = membershipService;
        this.paymentService = paymentService;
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
        String msg = "ACTIVE".equalsIgnoreCase(response.getStatus())
                ? "Membership successfully activated"
                : "Subscription initiated. Pending payment verification.";
        return ResponseEntity.ok(ApiResponse.success(msg, response));
    }

    @PostMapping("/cancel")
    @Operation(summary = "Cancel active subscription at period end")
    public ResponseEntity<ApiResponse<Void>> cancelSubscription(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        membershipService.cancelSubscription(userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success("Subscription cancelled successfully."));
    }

    @GetMapping("/payments")
    @Operation(summary = "Get payment history and pending transactions for authenticated member")
    public ResponseEntity<ApiResponse<List<PaymentResponse>>> getMyPayments(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        List<PaymentResponse> payments = paymentService.getUserPayments(userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success(payments));
    }

    @PostMapping("/payments/{paymentId}/confirm")
    @Operation(summary = "Submit payment reference/confirmation for pending concierge verification")
    public ResponseEntity<ApiResponse<PaymentResponse>> confirmPayment(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long paymentId,
            @RequestBody(required = false) Map<String, String> body
    ) {
        String reference = body != null && body.containsKey("reference") ? body.get("reference") : null;
        // User submission records reference and triggers concierge verification
        PaymentResponse response = paymentService.verifyAndActivatePayment(paymentId, reference, userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success("Payment verified and subscription activated.", response));
    }
}
