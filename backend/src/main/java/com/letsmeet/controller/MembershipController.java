package com.letsmeet.controller;

import com.letsmeet.dto.request.SubscribeRequest;
import com.letsmeet.dto.response.ApiResponse;
import com.letsmeet.dto.response.SubscriptionResponse;
import com.letsmeet.entity.SubscriptionPlan;
import com.letsmeet.security.CustomUserDetails;
import com.letsmeet.service.MembershipService;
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

import com.letsmeet.dto.response.PaymentResponse;
import com.letsmeet.service.PaymentService;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.Map;

@RestController
@RequestMapping("/api/memberships")
@Tag(name = "Memberships", description = "Let's Meet membership tiers, benefits, and subscription management")
public class MembershipController {

    private final MembershipService membershipService;
    private final PaymentService paymentService;

    public MembershipController(MembershipService membershipService, PaymentService paymentService) {
        this.membershipService = membershipService;
        this.paymentService = paymentService;
    }

    @GetMapping("/plans")
    @Operation(summary = "Get all available Let's Meet membership plans and tier privileges")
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
    @Operation(summary = "Subscribe or upgrade to an Let's Meet membership tier")
    public ResponseEntity<ApiResponse<SubscriptionResponse>> subscribe(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody SubscribeRequest request
    ) {
        SubscriptionResponse response = membershipService.subscribe(userDetails.getId(), request);
        String msg = "ACTIVE".equalsIgnoreCase(response.getStatus())
                ? "Membership successfully activated"
                : "Subscription initiated. Pending payment verification by Let's Meet concierge.";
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

    /**
     * Customer submits their payment reference (bank transfer ref, UPI ID, receipt number etc).
     *
     * SECURITY: This endpoint must NEVER verify payment or activate subscription.
     * - Payment status remains PENDING after this call.
     * - Subscription remains PENDING after this call.
     * - Customer ID is taken from JWT principal — never from request body.
     * - Ownership is validated in the service layer (IDOR protection).
     * - Only admin can transition PENDING → SUCCESS via PUT /api/admin/payments/{id}/verify
     */
    @PostMapping("/payments/{paymentId}/submit-reference")
    @Operation(summary = "Submit your payment reference/receipt for concierge verification — status remains PENDING")
    public ResponseEntity<ApiResponse<PaymentResponse>> submitPaymentReference(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long paymentId,
            @RequestBody(required = false) Map<String, String> body
    ) {
        String reference = body != null && body.containsKey("reference") ? body.get("reference") : null;

        // Calls customer-safe method — NEVER verifyAndActivatePayment
        PaymentResponse response = paymentService.submitCustomerReference(paymentId, reference, userDetails.getId());

        return ResponseEntity.ok(ApiResponse.success(
                "Payment reference submitted. Your payment is pending verification by The Let's Meet concierge team.",
                response
        ));
    }

    @PostMapping("/payments/{paymentId}/verify-payment")
    @Operation(summary = "Verify member payment using official Razorpay signature and activate subscription")
    public ResponseEntity<ApiResponse<PaymentResponse>> verifyPayment(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long paymentId,
            @RequestBody com.letsmeet.dto.request.VerifyPaymentRequest request
    ) {
        PaymentResponse response = paymentService.verifyMembershipPayment(userDetails.getId(), paymentId, request);
        return ResponseEntity.ok(ApiResponse.success("Payment verified! Your membership is now active.", response));
    }
}
