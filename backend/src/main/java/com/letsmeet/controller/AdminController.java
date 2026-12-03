package com.letsmeet.controller;

import com.letsmeet.dto.request.MatchmakerRecommendRequest;
import com.letsmeet.dto.request.ModerationActionRequest;
import com.letsmeet.dto.request.UpdateUserStatusRequest;
import com.letsmeet.dto.request.CreateSubscriptionPlanRequest;
import com.letsmeet.dto.request.UpdateSubscriptionPlanRequest;
import com.letsmeet.dto.request.AdminGrantMembershipRequest;
import com.letsmeet.dto.response.*;
import com.letsmeet.entity.AuditLog;
import com.letsmeet.entity.ModerationLog;
import com.letsmeet.entity.SubscriptionPlan;
import com.letsmeet.entity.User;
import com.letsmeet.entity.enums.ReportStatus;
import com.letsmeet.entity.enums.UserStatus;
import com.letsmeet.entity.enums.VerificationStatus;
import com.letsmeet.exception.ResourceNotFoundException;
import com.letsmeet.repository.UserRepository;
import com.letsmeet.security.CustomUserDetails;
import com.letsmeet.service.AdminService;
import com.letsmeet.service.MatchmakerService;
import com.letsmeet.service.ModerationService;
import com.letsmeet.service.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ROLE_SUPER_ADMIN')")
@Tag(name = "Admin Concierge & Trust Center", description = "Backoffice management, trust metrics, verification and report triage")
public class AdminController {

    private final AdminService adminService;
    private final PaymentService paymentService;

    @Autowired(required = false)
    private MatchmakerService matchmakerService;

    @Autowired(required = false)
    private ModerationService moderationService;

    @Autowired(required = false)
    private UserRepository userRepository;

    @Autowired(required = false)
    private com.letsmeet.service.LegalService legalService;

    @Autowired
    public AdminController(AdminService adminService, PaymentService paymentService,
                           @Autowired(required = false) MatchmakerService matchmakerService,
                           @Autowired(required = false) ModerationService moderationService,
                           @Autowired(required = false) UserRepository userRepository) {
        this.adminService = adminService;
        this.paymentService = paymentService;
        this.matchmakerService = matchmakerService;
        this.moderationService = moderationService;
        this.userRepository = userRepository;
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
    @Operation(summary = "Get paginated user directory with search")
    public ResponseEntity<ApiResponse<Page<UserProfileResponse>>> getUsers(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        Page<UserProfileResponse> users = (search != null && !search.trim().isEmpty())
                ? adminService.getUsers(search, safePage(page, size))
                : adminService.getUsers(safePage(page, size));
        return ResponseEntity.ok(ApiResponse.success(users));
    }

    public ResponseEntity<ApiResponse<Page<UserProfileResponse>>> getUsers(int page, int size) {
        return getUsers(null, page, size);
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

    // Matchmaker Administration Endpoints
    @GetMapping("/matchmaker/requests")
    @Operation(summary = "Get all matchmaker assistance requests")
    public ResponseEntity<ApiResponse<Page<MatchmakerRequestResponse>>> getMatchmakerRequests(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        if (matchmakerService == null) {
            return ResponseEntity.ok(ApiResponse.success(Page.empty()));
        }
        Page<MatchmakerRequestResponse> requests = matchmakerService.getAllRequests(safePage(page, size));
        return ResponseEntity.ok(ApiResponse.success(requests));
    }

    @PutMapping("/matchmaker/requests/{id}/assign")
    @Operation(summary = "Assign a dedicated matchmaker to a member request")
    public ResponseEntity<ApiResponse<MatchmakerRequestResponse>> assignMatchmaker(
            @PathVariable Long id,
            @RequestParam Long matchmakerId
    ) {
        if (matchmakerService == null) {
            throw new ResourceNotFoundException("Matchmaker service unavailable");
        }
        MatchmakerRequestResponse res = matchmakerService.assignMatchmaker(id, matchmakerId);
        return ResponseEntity.ok(ApiResponse.success("Matchmaker assigned successfully.", res));
    }

    @PostMapping("/matchmaker/recommend")
    @Operation(summary = "Recommend a candidate to a member with private and public notes")
    public ResponseEntity<ApiResponse<MatchmakerRecommendationResponse>> recommendCandidate(
            @AuthenticationPrincipal CustomUserDetails adminDetails,
            @Valid @RequestBody MatchmakerRecommendRequest request
    ) {
        if (matchmakerService == null) {
            throw new ResourceNotFoundException("Matchmaker service unavailable");
        }
        MatchmakerRecommendationResponse res = matchmakerService.recommendCandidate(adminDetails.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Matchmaker recommendation created.", res));
    }

    // Moderation Endpoints
    @PostMapping("/moderation/action")
    @Operation(summary = "Execute safety moderation action (WARN, RESTRICT, SUSPEND, BAN, REMOVE_CONTENT)")
    public ResponseEntity<ApiResponse<ModerationLog>> executeModerationAction(
            @AuthenticationPrincipal CustomUserDetails adminDetails,
            @Valid @RequestBody ModerationActionRequest request
    ) {
        if (moderationService == null) {
            throw new ResourceNotFoundException("Moderation service unavailable");
        }
        ModerationLog log = moderationService.executeModerationAction(adminDetails.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Moderation action applied.", log));
    }

    @GetMapping("/moderation/user/{userId}/risk")
    @Operation(summary = "Calculate member trust risk score and factor analysis")
    public ResponseEntity<ApiResponse<ModerationService.ModerationRisk>> getUserRisk(
            @PathVariable Long userId
    ) {
        if (moderationService == null || userRepository == null) {
            throw new ResourceNotFoundException("Moderation service unavailable");
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found"));
        ModerationService.ModerationRisk risk = moderationService.calculateRisk(user);
        return ResponseEntity.ok(ApiResponse.success(risk));
    }

    @GetMapping("/payments")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN') or hasAnyAuthority('ROLE_ADMIN', 'ROLE_SUPER_ADMIN')")
    @Operation(summary = "Financial controls: Get paginated transaction records sorted newest first")
    public ResponseEntity<ApiResponse<Page<PaymentResponse>>> getPayments(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(Math.max(1, size), 100), Sort.by(Sort.Direction.DESC, "id"));
        Page<PaymentResponse> payments = paymentService.getAllPayments(pageable);
        return ResponseEntity.ok(ApiResponse.success(payments));
    }

    @GetMapping("/payments/pending")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN') or hasAnyAuthority('ROLE_ADMIN', 'ROLE_SUPER_ADMIN')")
    @Operation(summary = "Financial controls: Get all pending and under-review concierge payments")
    public ResponseEntity<ApiResponse<List<PaymentResponse>>> getPendingPayments() {
        List<PaymentResponse> pending = paymentService.getPendingPayments();
        return ResponseEntity.ok(ApiResponse.success(pending));
    }

    @PutMapping("/payments/{id}/verify")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN') or hasAnyAuthority('ROLE_ADMIN', 'ROLE_SUPER_ADMIN')")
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

    @PostMapping("/membership-payments/{referenceId}/verify")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN') or hasAnyAuthority('ROLE_ADMIN', 'ROLE_SUPER_ADMIN')")
    @Operation(summary = "Financial controls: Verify UPI membership payment by reference ID and activate subscription")
    public ResponseEntity<ApiResponse<com.letsmeet.dto.response.PaymentStatusResponse>> verifyMembershipPaymentByReference(
            @AuthenticationPrincipal CustomUserDetails adminDetails,
            @PathVariable("referenceId") String referenceId,
            @RequestBody(required = false) Map<String, String> body
    ) {
        String txnId = body != null && body.containsKey("transactionId") ? body.get("transactionId") : null;
        com.letsmeet.dto.response.PaymentStatusResponse response = paymentService.verifyPaymentByReference(referenceId, txnId, adminDetails.getId());
        return ResponseEntity.ok(ApiResponse.success("Payment verified and membership activated.", response));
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

    @PostMapping("/payments/{id}/refund")
    @PreAuthorize("hasAuthority('ROLE_SUPER_ADMIN')")
    @Operation(summary = "Financial controls: Process real refund via Razorpay for a member payment")
    public ResponseEntity<ApiResponse<PaymentResponse>> refundPayment(
            @AuthenticationPrincipal CustomUserDetails adminDetails,
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body
    ) {
        String reason = body != null && body.containsKey("reason") ? body.get("reason") : "Admin requested refund";
        PaymentResponse response = paymentService.refundPayment(id, reason, adminDetails.getId());
        return ResponseEntity.ok(ApiResponse.success("Payment refunded successfully via Razorpay.", response));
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
    @Operation(summary = "Super Admin only: update platform operational configurations and system settings")
    public ResponseEntity<ApiResponse<Map<String, String>>> updateSettings(
            @AuthenticationPrincipal CustomUserDetails adminDetails,
            @RequestBody Map<String, String> settings
    ) {
        Map<String, String> updated = adminService.updatePlatformSettings(adminDetails.getId(), settings);
        return ResponseEntity.ok(ApiResponse.success("Platform settings updated successfully.", updated));
    }

    @GetMapping("/grievances")
    @Operation(summary = "Get statutory grievance tickets queue")
    public ResponseEntity<ApiResponse<org.springframework.data.domain.Page<com.letsmeet.dto.response.GrievanceTicketResponse>>> getGrievances(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        if (legalService == null) {
            return ResponseEntity.ok(ApiResponse.success(org.springframework.data.domain.Page.empty()));
        }
        org.springframework.data.domain.Page<com.letsmeet.dto.response.GrievanceTicketResponse> grievances = legalService.getAdminGrievances(status, safePage(page, size));
        return ResponseEntity.ok(ApiResponse.success(grievances));
    }

    @PutMapping("/grievances/{ticketNumber}/resolve")
    @Operation(summary = "Resolve statutory grievance complaint")
    public ResponseEntity<ApiResponse<com.letsmeet.dto.response.GrievanceTicketResponse>> resolveGrievance(
            @PathVariable String ticketNumber,
            @RequestBody(required = false) Map<String, String> body
    ) {
        if (legalService == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Legal service not configured", "SERVICE_UNAVAILABLE"));
        }
        String summary = body != null && body.containsKey("summary") ? body.get("summary") : "Resolved by trust & compliance desk.";
        String status = body != null && body.containsKey("status") ? body.get("status") : "RESOLVED";
        com.letsmeet.dto.response.GrievanceTicketResponse res = legalService.resolveGrievance(ticketNumber, summary, status);
        return ResponseEntity.ok(ApiResponse.success("Grievance resolved.", res));
    }

    @GetMapping("/privacy-requests")
    @Operation(summary = "Get Data Principal privacy requests queue (DPDP Act)")
    public ResponseEntity<ApiResponse<org.springframework.data.domain.Page<com.letsmeet.dto.response.PrivacyRequestResponse>>> getPrivacyRequests(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        if (legalService == null) {
            return ResponseEntity.ok(ApiResponse.success(org.springframework.data.domain.Page.empty()));
        }
        org.springframework.data.domain.Page<com.letsmeet.dto.response.PrivacyRequestResponse> requests = legalService.getAdminPrivacyRequests(status, safePage(page, size));
        return ResponseEntity.ok(ApiResponse.success(requests));
    }

    @PutMapping("/privacy-requests/{requestNumber}/process")
    @Operation(summary = "Process Data Principal privacy request")
    public ResponseEntity<ApiResponse<com.letsmeet.dto.response.PrivacyRequestResponse>> processPrivacyRequest(
            @PathVariable String requestNumber,
            @RequestBody(required = false) Map<String, String> body
    ) {
        if (legalService == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Legal service not configured", "SERVICE_UNAVAILABLE"));
        }
        String notes = body != null && body.containsKey("notes") ? body.get("notes") : "Processed per statutory guidelines.";
        String status = body != null && body.containsKey("status") ? body.get("status") : "PROCESSED";
        com.letsmeet.dto.response.PrivacyRequestResponse res = legalService.processPrivacyRequest(requestNumber, notes, status);
        return ResponseEntity.ok(ApiResponse.success("Privacy request processed.", res));
    }

    // ─────────────────────────────────────────────────────────────────────────
    // DYNAMIC PLANS & PRICING MANAGEMENT (ADMIN CONTROLS)
    // ─────────────────────────────────────────────────────────────────────────

    @GetMapping("/plans")
    @Operation(summary = "Get all membership tiers and pricing structures for admin configuration")
    public ResponseEntity<ApiResponse<List<SubscriptionPlan>>> getAllPlans() {
        List<SubscriptionPlan> plans = adminService.getAllPlans();
        return ResponseEntity.ok(ApiResponse.success(plans));
    }

    @GetMapping("/plans/{id}")
    @Operation(summary = "Get single plan configuration")
    public ResponseEntity<ApiResponse<SubscriptionPlan>> getPlanById(@PathVariable Long id) {
        SubscriptionPlan plan = adminService.getPlanById(id);
        return ResponseEntity.ok(ApiResponse.success(plan));
    }

    @PostMapping("/plans")
    @PreAuthorize("hasAuthority('ROLE_SUPER_ADMIN')")
    @Operation(summary = "Create a new subscription plan and pricing tier")
    public ResponseEntity<ApiResponse<SubscriptionPlan>> createPlan(
            @AuthenticationPrincipal CustomUserDetails adminDetails,
            @Valid @RequestBody CreateSubscriptionPlanRequest request
    ) {
        SubscriptionPlan created = adminService.createPlan(adminDetails.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Subscription plan created successfully", created));
    }

    @PutMapping("/plans/{id}")
    @PreAuthorize("hasAuthority('ROLE_SUPER_ADMIN')")
    @Operation(summary = "Update an existing subscription plan and pricing. Protects historical transactions.")
    public ResponseEntity<ApiResponse<SubscriptionPlan>> updatePlan(
            @AuthenticationPrincipal CustomUserDetails adminDetails,
            @PathVariable Long id,
            @Valid @RequestBody UpdateSubscriptionPlanRequest request
    ) {
        SubscriptionPlan updated = adminService.updatePlan(adminDetails.getId(), id, request);
        return ResponseEntity.ok(ApiResponse.success("Subscription plan updated successfully", updated));
    }

    @PatchMapping("/plans/{id}/status")
    @PreAuthorize("hasAuthority('ROLE_SUPER_ADMIN')")
    @Operation(summary = "Quick toggle for plan active, public visibility, or featured status")
    public ResponseEntity<ApiResponse<SubscriptionPlan>> togglePlanStatus(
            @AuthenticationPrincipal CustomUserDetails adminDetails,
            @PathVariable Long id,
            @RequestBody Map<String, Object> body
    ) {
        SubscriptionPlan updated = adminService.togglePlanStatus(adminDetails.getId(), id, body);
        return ResponseEntity.ok(ApiResponse.success("Plan status updated", updated));
    }

    @DeleteMapping("/plans/{id}")
    @PreAuthorize("hasAuthority('ROLE_SUPER_ADMIN')")
    @Operation(summary = "Archive/Deactivate subscription plan to protect historical records")
    public ResponseEntity<ApiResponse<Void>> deletePlan(
            @AuthenticationPrincipal CustomUserDetails adminDetails,
            @PathVariable Long id
    ) {
        adminService.deletePlan(adminDetails.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("Subscription plan archived successfully"));
    }

    // ─────────────────────────────────────────────────────────────────────────
    // MANUAL MEMBERSHIP OVERRIDE (ADMIN CONTROLS)
    // ─────────────────────────────────────────────────────────────────────────

    @PostMapping("/users/{userId}/membership/grant")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ROLE_SUPER_ADMIN')")
    @Operation(summary = "Manually grant Premium/Unlimited Connects membership to a user (supports offline QR/WhatsApp payment)")
    public ResponseEntity<ApiResponse<SubscriptionResponse>> grantUserMembership(
            @AuthenticationPrincipal CustomUserDetails adminDetails,
            @PathVariable Long userId,
            @Valid @RequestBody AdminGrantMembershipRequest request
    ) {
        SubscriptionResponse response = adminService.grantUserMembership(adminDetails.getId(), userId, request);
        return ResponseEntity.ok(ApiResponse.success("Membership successfully granted to user", response));
    }

    @PostMapping("/users/{userId}/membership/revoke")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ROLE_SUPER_ADMIN')")
    @Operation(summary = "Manually cancel or revoke an active membership for a user")
    public ResponseEntity<ApiResponse<Void>> revokeUserMembership(
            @AuthenticationPrincipal CustomUserDetails adminDetails,
            @PathVariable Long userId,
            @RequestBody(required = false) Map<String, String> body
    ) {
        String reason = body != null && body.containsKey("reason") ? body.get("reason") : "Administrative cancellation";
        adminService.revokeUserMembership(adminDetails.getId(), userId, reason);
        return ResponseEntity.ok(ApiResponse.success("User membership successfully revoked"));
    }

    // ─────────────────────────────────────────────────────────────────────────
    // CSV EXPORT SUITE
    // ─────────────────────────────────────────────────────────────────────────

    @GetMapping(value = "/export/users", produces = "text/csv")
    @Operation(summary = "Export users directory as CSV")
    public ResponseEntity<String> exportUsersCsv() {
        String csv = adminService.exportUsersCsv();
        return ResponseEntity.ok()
                .header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"users.csv\"")
                .body(csv);
    }

    @GetMapping(value = "/export/payments", produces = "text/csv")
    @PreAuthorize("hasAuthority('ROLE_SUPER_ADMIN')")
    @Operation(summary = "Export financial payments audit log as CSV")
    public ResponseEntity<String> exportPaymentsCsv() {
        String csv = adminService.exportPaymentsCsv();
        return ResponseEntity.ok()
                .header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"payments.csv\"")
                .body(csv);
    }

    @GetMapping(value = "/export/audit-logs", produces = "text/csv")
    @PreAuthorize("hasAuthority('ROLE_SUPER_ADMIN')")
    @Operation(summary = "Export administrative audit trail as CSV")
    public ResponseEntity<String> exportAuditLogsCsv() {
        String csv = adminService.exportAuditLogsCsv();
        return ResponseEntity.ok()
                .header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"audit-logs.csv\"")
                .body(csv);
    }

    @GetMapping(value = "/export/meetups", produces = "text/csv")
    @Operation(summary = "Export meetups directory as CSV")
    public ResponseEntity<String> exportMeetupsCsv() {
        String csv = adminService.exportMeetupsCsv();
        return ResponseEntity.ok()
                .header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"meetups.csv\"")
                .body(csv);
    }
}
