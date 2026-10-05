package com.amoria.controller;

import com.amoria.dto.request.UpdateUserStatusRequest;
import com.amoria.dto.response.AdminDashboardResponse;
import com.amoria.dto.response.ApiResponse;
import com.amoria.dto.response.ReportResponse;
import com.amoria.dto.response.UserProfileResponse;
import com.amoria.dto.response.VerificationQueueResponse;
import com.amoria.entity.AuditLog;
import com.amoria.entity.enums.ReportStatus;
import com.amoria.entity.enums.UserStatus;
import com.amoria.entity.enums.VerificationStatus;
import com.amoria.security.CustomUserDetails;
import com.amoria.service.AdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.amoria.dto.response.PaymentResponse;
import com.amoria.service.PaymentService;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ROLE_SUPER_ADMIN')")
@Tag(name = "Admin Concierge & Trust Center", description = "Backoffice management, trust metrics, verification and report triage")
public class AdminController {

    private final AdminService adminService;
    private final PaymentService paymentService;

    public AdminController(AdminService adminService, PaymentService paymentService) {
        this.adminService = adminService;
        this.paymentService = paymentService;
    }

    private Pageable safePage(int page, int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), 100);
        return PageRequest.of(safePage, safeSize);
    }

    @GetMapping("/dashboard")
    @Operation(summary = "Get aggregated real-time platform metrics and KPIs")
    public ResponseEntity<ApiResponse<AdminDashboardResponse>> getDashboardStats() {
        AdminDashboardResponse stats = adminService.getDashboardStats();
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @GetMapping("/users")
    @Operation(summary = "Get paginated user directory")
    public ResponseEntity<ApiResponse<Page<UserProfileResponse>>> getUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        Page<UserProfileResponse> users = adminService.getUsers(safePage(page, size));
        return ResponseEntity.ok(ApiResponse.success(users));
    }

    @GetMapping("/users/{id}")
    @Operation(summary = "Inspect single member dossier and administrative attributes")
    public ResponseEntity<ApiResponse<UserProfileResponse>> getUserById(@PathVariable Long id) {
        UserProfileResponse user = adminService.getUserById(id);
        return ResponseEntity.ok(ApiResponse.success(user));
    }

    @PutMapping("/users/{id}/status")
    @Operation(summary = "Update member status (ACTIVE, SUSPENDED, BANNED)")
    public ResponseEntity<ApiResponse<Void>> updateUserStatus(
            @AuthenticationPrincipal CustomUserDetails adminDetails,
            @PathVariable Long id,
            @Valid @RequestBody UpdateUserStatusRequest request
    ) {
        UserStatus status = request.getStatus();
        adminService.updateUserStatus(adminDetails.getId(), id, status, request.getReason());
        return ResponseEntity.ok(ApiResponse.success("User status updated to " + status));
    }

    @GetMapping("/verifications")
    @Operation(summary = "Get verification submissions queue")
    public ResponseEntity<ApiResponse<List<VerificationQueueResponse>>> getVerifications(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        VerificationStatus vStatus = null;
        if (status != null && !status.trim().isEmpty()) {
            try { vStatus = VerificationStatus.valueOf(status.toUpperCase()); } catch (Exception ignored) {}
        }
        List<VerificationQueueResponse> list = adminService.getVerificationQueue(vStatus, safePage(page, size));
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @PutMapping("/verifications/{id}/approve")
    @Operation(summary = "Approve member identity verification and grant Trust Badge")
    public ResponseEntity<ApiResponse<Void>> approveVerification(
            @AuthenticationPrincipal CustomUserDetails adminDetails,
            @PathVariable Long id
    ) {
        adminService.reviewVerification(adminDetails.getId(), id, true, "Approved by admin");
        return ResponseEntity.ok(ApiResponse.success("Verification approved. Trust Badge granted."));
    }

    @PutMapping("/verifications/{id}/reject")
    @Operation(summary = "Reject member verification with feedback reason")
    public ResponseEntity<ApiResponse<Void>> rejectVerification(
            @AuthenticationPrincipal CustomUserDetails adminDetails,
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body
    ) {
        String reason = body != null && body.containsKey("reason") ? body.get("reason") : "Documentation unclear or invalid";
        adminService.reviewVerification(adminDetails.getId(), id, false, reason);
        return ResponseEntity.ok(ApiResponse.success("Verification rejected."));
    }

    @GetMapping("/reports")
    @Operation(summary = "Get safety reports queue")
    public ResponseEntity<ApiResponse<List<ReportResponse>>> getReports(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        ReportStatus rStatus = null;
        if (status != null && !status.trim().isEmpty()) {
            try { rStatus = ReportStatus.valueOf(status.toUpperCase()); } catch (Exception ignored) {}
        }
        List<ReportResponse> list = adminService.getReports(rStatus, safePage(page, size));
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @PutMapping("/reports/{id}/resolve")
    @Operation(summary = "Resolve reported incident and record action taken")
    public ResponseEntity<ApiResponse<Void>> resolveReport(
            @AuthenticationPrincipal CustomUserDetails adminDetails,
            @PathVariable Long id,
            @RequestBody Map<String, String> body
    ) {
        String action = body.getOrDefault("action", "WARNING_ISSUED");
        String notes = body.getOrDefault("notes", "Reviewed and actioned by trust and safety officer");
        adminService.resolveReport(adminDetails.getId(), id, action, notes);
        return ResponseEntity.ok(ApiResponse.success("Report resolved successfully."));
    }

    @GetMapping("/payments")
    @PreAuthorize("hasAuthority('ROLE_SUPER_ADMIN')")
    @Operation(summary = "Financial controls: Get paginated transaction records and pending concierge payment submissions")
    public ResponseEntity<ApiResponse<Page<PaymentResponse>>> getPayments(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        Page<PaymentResponse> payments = paymentService.getAllPayments(safePage(page, size));
        return ResponseEntity.ok(ApiResponse.success(payments));
    }

    @PutMapping("/payments/{id}/verify")
    @PreAuthorize("hasAuthority('ROLE_SUPER_ADMIN')")
    @Operation(summary = "Financial controls: Verify member payment and activate their subscription tier")
    public ResponseEntity<ApiResponse<PaymentResponse>> verifyPayment(
            @AuthenticationPrincipal CustomUserDetails adminDetails,
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body
    ) {
        String txnId = body != null && body.containsKey("transactionId") ? body.get("transactionId") : null;
        PaymentResponse response = paymentService.verifyAndActivatePayment(id, txnId, adminDetails.getId());
        return ResponseEntity.ok(ApiResponse.success("Payment verified and subscription activated successfully.", response));
    }

    @PutMapping("/payments/{id}/reject")
    @PreAuthorize("hasAuthority('ROLE_SUPER_ADMIN')")
    @Operation(summary = "Financial controls: Reject member payment and cancel pending subscription")
    public ResponseEntity<ApiResponse<PaymentResponse>> rejectPayment(
            @AuthenticationPrincipal CustomUserDetails adminDetails,
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body
    ) {
        String reason = body != null && body.containsKey("reason") ? body.get("reason") : "Payment verification failed";
        PaymentResponse response = paymentService.rejectPayment(id, reason, adminDetails.getId());
        return ResponseEntity.ok(ApiResponse.success("Payment marked as failed.", response));
    }

    @GetMapping("/audit-logs")
    @PreAuthorize("hasAuthority('ROLE_SUPER_ADMIN')")
    @Operation(summary = "Super Admin only: inspect security and operational audit logs")
    public ResponseEntity<ApiResponse<Page<AuditLog>>> getAuditLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        Page<AuditLog> logs = adminService.getAuditLogs(safePage(page, size));
        return ResponseEntity.ok(ApiResponse.success(logs));
    }

    @GetMapping("/settings")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ROLE_SUPER_ADMIN')")
    @Operation(summary = "Get platform operational configurations and system settings")
    public ResponseEntity<ApiResponse<Map<String, String>>> getSettings() {
        Map<String, String> settings = adminService.getPlatformSettings();
        return ResponseEntity.ok(ApiResponse.success(settings));
    }

    @PutMapping("/settings")
    @PreAuthorize("hasAuthority('ROLE_SUPER_ADMIN')")
    @Operation(summary = "Super Admin only: update platform operational parameters")
    public ResponseEntity<ApiResponse<Map<String, String>>> updateSettings(
            @AuthenticationPrincipal CustomUserDetails adminDetails,
            @RequestBody Map<String, String> newSettings
    ) {
        Map<String, String> updated = adminService.updatePlatformSettings(adminDetails.getId(), newSettings);
        return ResponseEntity.ok(ApiResponse.success("Platform settings updated successfully", updated));
    }
}