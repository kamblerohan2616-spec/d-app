package com.letsmeet.service;

import com.letsmeet.dto.response.AdminDashboardResponse;
import com.letsmeet.dto.response.ReportResponse;
import com.letsmeet.dto.response.UserProfileResponse;
import com.letsmeet.dto.response.VerificationQueueResponse;
import com.letsmeet.entity.AuditLog;
import com.letsmeet.entity.Report;
import com.letsmeet.entity.User;
import com.letsmeet.entity.UserPreference;
import com.letsmeet.entity.UserProfile;
import com.letsmeet.entity.UserVerification;
import com.letsmeet.entity.enums.ReportStatus;
import com.letsmeet.entity.enums.Severity;
import com.letsmeet.entity.enums.UserStatus;
import com.letsmeet.entity.enums.VerificationStatus;
import com.letsmeet.exception.ResourceNotFoundException;
import com.letsmeet.repository.AuditLogRepository;
import com.letsmeet.entity.Notification;
import com.letsmeet.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import com.letsmeet.repository.MatchRepository;
import com.letsmeet.repository.MessageRepository;
import com.letsmeet.repository.PaymentRepository;
import com.letsmeet.repository.RefreshTokenRepository;
import com.letsmeet.repository.ReportRepository;
import com.letsmeet.repository.SubscriptionRepository;
import com.letsmeet.repository.UserPreferenceRepository;
import com.letsmeet.repository.UserProfileRepository;
import com.letsmeet.repository.UserRepository;
import com.letsmeet.repository.UserVerificationRepository;
import com.letsmeet.entity.PlatformSetting;
import com.letsmeet.repository.PlatformSettingRepository;
import java.util.Map;
import java.util.LinkedHashMap;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final UserProfileRepository profileRepository;
    private final UserPreferenceRepository preferenceRepository;
    private final UserVerificationRepository verificationRepository;
    private final MatchRepository matchRepository;
    private final MessageRepository messageRepository;
    private final ReportRepository reportRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final PaymentRepository paymentRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final AuditLogRepository auditLogRepository;
    private final AuthService authService;
    private PlatformSettingRepository platformSettingRepository;
    @Autowired(required = false)
    private NotificationRepository notificationRepository;
    @Autowired(required = false)
    private com.letsmeet.repository.SubscriptionPlanRepository planRepository;
    @Autowired(required = false)
    private com.letsmeet.repository.MeetupRepository meetupRepository;

    @org.springframework.beans.factory.annotation.Autowired(required = false)
    public void setPlatformSettingRepository(PlatformSettingRepository platformSettingRepository) {
        this.platformSettingRepository = platformSettingRepository;
    }

    @org.springframework.beans.factory.annotation.Autowired(required = false)
    public void setPlanRepository(com.letsmeet.repository.SubscriptionPlanRepository planRepository) {
        this.planRepository = planRepository;
    }

    @org.springframework.beans.factory.annotation.Autowired(required = false)
    public void setMeetupRepository(com.letsmeet.repository.MeetupRepository meetupRepository) {
        this.meetupRepository = meetupRepository;
    }

    public AdminService(UserRepository userRepository,
                        UserProfileRepository profileRepository,
                        UserPreferenceRepository preferenceRepository,
                        UserVerificationRepository verificationRepository,
                        MatchRepository matchRepository,
                        MessageRepository messageRepository,
                        ReportRepository reportRepository,
                        SubscriptionRepository subscriptionRepository,
                        PaymentRepository paymentRepository,
                        RefreshTokenRepository refreshTokenRepository,
                        AuditLogRepository auditLogRepository,
                        AuthService authService) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.preferenceRepository = preferenceRepository;
        this.verificationRepository = verificationRepository;
        this.matchRepository = matchRepository;
        this.messageRepository = messageRepository;
        this.reportRepository = reportRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.paymentRepository = paymentRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.auditLogRepository = auditLogRepository;
        this.authService = authService;
        this.platformSettingRepository = null;
    }

    @Transactional(readOnly = true)
    public AdminDashboardResponse getDashboardStats() {
        long totalUsers = userRepository.count();
        long activeUsers = userRepository.countByStatus(UserStatus.ACTIVE);
        long verifiedUsers = userRepository.countByIsVerifiedTrue();
        long pendingVerifications = verificationRepository.countByStatus(VerificationStatus.PENDING);
        long totalMatches = matchRepository.count();
        long totalMessages = messageRepository.count();
        long pendingReports = reportRepository.countByStatus(ReportStatus.PENDING);
        long totalSubscriptions = subscriptionRepository.count();

        // Real aggregated revenue from database transactions
        BigDecimal totalRevenue = paymentRepository.calculateTotalSuccessfulRevenue();
        double realRevenue = totalRevenue != null ? totalRevenue.doubleValue() : 0.0;

        return new AdminDashboardResponse(
                totalUsers,
                activeUsers,
                verifiedUsers,
                pendingVerifications,
                totalMatches,
                totalMessages,
                pendingReports,
                totalSubscriptions,
                realRevenue
        );
    }

    private UserProfileResponse mapAndEnrichUser(User user) {
        UserProfile profile = profileRepository.findByUserId(user.getId()).orElse(null);
        UserPreference preference = preferenceRepository.findByUserId(user.getId()).orElse(null);
        UserProfileResponse res = authService.mapToUserProfileResponse(user, profile, preference);
        subscriptionRepository.findActiveSubscription(user.getId(), LocalDateTime.now()).ifPresent(sub -> {
            if (sub.getPlan() != null && !"FREE".equalsIgnoreCase(sub.getPlan().getCode())) {
                res.setPremium(true);
                res.setMembershipPlan(sub.getPlan().getName());
            }
        });
        return res;
    }

    @Transactional(readOnly = true)
    public Page<UserProfileResponse> getUsers(Pageable pageable) {
        return userRepository.findAll(pageable).map(this::mapAndEnrichUser);
    }

    @Transactional(readOnly = true)
    public Page<UserProfileResponse> getUsers(String search, Pageable pageable) {
        if (search == null || search.trim().isEmpty()) {
            return getUsers(pageable);
        }
        Page<User> usersPage = userRepository.searchUsers(search.trim(), pageable);
        return usersPage.map(this::mapAndEnrichUser);
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getUserById(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
        return mapAndEnrichUser(user);
    }

    @Transactional
    public void updateUserStatus(Long adminId, Long targetUserId, UserStatus status, String reason) {
        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new ResourceNotFoundException("Admin not found"));
        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        user.setStatus(status);
        userRepository.save(user);

        // When a user is suspended or banned, invalidate all active sessions immediately
        if (status == UserStatus.SUSPENDED || status == UserStatus.BANNED) {
            refreshTokenRepository.revokeAllByUserId(targetUserId, Instant.now());
        }

        auditLogRepository.save(new AuditLog(admin, "ADMIN_USER_STATUS_CHANGE", "User", user.getId(),
                "Changed user status to " + status + ". Reason: " + reason, Severity.HIGH));
    }

    @Transactional(readOnly = true)
    public List<VerificationQueueResponse> getVerificationQueue(VerificationStatus status, Pageable pageable) {
        List<UserVerification> list = status != null ?
                verificationRepository.findByStatusOrderByCreatedAtDesc(status, pageable) :
                verificationRepository.findAll(pageable).getContent();

        List<VerificationQueueResponse> responses = new ArrayList<>();
        for (UserVerification uv : list) {
            responses.add(new VerificationQueueResponse(
                    uv.getId(),
                    uv.getUser().getId(),
                    uv.getUser().getFullName(),
                    uv.getUser().getEmail(),
                    uv.getVerificationType(),
                    uv.getStatus().name(),
                    uv.getDocumentUrl(),
                    uv.getRejectionReason(),
                    uv.getCreatedAt(),
                    uv.getReviewedAt()
            ));
        }
        return responses;
    }

    @Transactional
    public void reviewVerification(Long adminId, Long verificationId, boolean approve, String reason) {
        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new ResourceNotFoundException("Admin not found"));
        UserVerification uv = verificationRepository.findById(verificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Verification request not found"));

        User user = uv.getUser();
        if (approve) {
            uv.setStatus(VerificationStatus.VERIFIED);
            user.setVerified(true);
            user.setStatus(UserStatus.ACTIVE);
        } else {
            uv.setStatus(VerificationStatus.REJECTED);
            uv.setRejectionReason(reason);
        }
        uv.setReviewedAt(LocalDateTime.now());
        verificationRepository.save(uv);
        userRepository.save(user);

        auditLogRepository.save(new AuditLog(admin, "VERIFICATION_REVIEWED", "UserVerification",
                uv.getId(), (approve ? "Approved" : "Rejected") + " verification for user " + user.getId(), Severity.MEDIUM));
    }

    @Transactional(readOnly = true)
    public List<ReportResponse> getReports(ReportStatus status, Pageable pageable) {
        List<Report> list = status != null ?
                reportRepository.findByStatusOrderByCreatedAtDesc(status, pageable) :
                reportRepository.findAll(pageable).getContent();

        List<ReportResponse> responses = new ArrayList<>();
        for (Report r : list) {
            responses.add(new ReportResponse(
                    r.getId(),
                    r.getReporter().getId(),
                    r.getReporter().getFullName(),
                    r.getReportedUser().getId(),
                    r.getReportedUser().getFullName(),
                    r.getCategory().name(),
                    r.getReason(),
                    r.getStatus().name(),
                    r.getActionTaken(),
                    r.getCreatedAt(),
                    r.getResolvedAt()
            ));
        }
        return responses;
    }

    @Transactional
    public void resolveReport(Long adminId, Long reportId, String action, String notes) {
        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new ResourceNotFoundException("Admin not found"));
        Report report = reportRepository.findById(reportId)
                .orElseThrow(() -> new ResourceNotFoundException("Report not found"));

        report.setStatus(ReportStatus.RESOLVED);
        report.setActionTaken(action + ": " + notes);
        report.setResolvedAt(LocalDateTime.now());
        reportRepository.save(report);

        auditLogRepository.save(new AuditLog(admin, "REPORT_RESOLVED", "Report", report.getId(),
                "Resolved report ID " + report.getId() + " with action: " + action, Severity.HIGH));
    }

    @Transactional(readOnly = true)
    public Page<AuditLog> getAuditLogs(Pageable pageable) {
        return auditLogRepository.findAllByOrderByCreatedAtDesc(pageable);
    }

    @Transactional(readOnly = true)
    public Map<String, String> getPlatformSettings() {
        Map<String, String> map = new LinkedHashMap<>();
        map.put("platform_name", "Let's Meet");
        map.put("currency", "INR");
        map.put("currency_symbol", "₹");
        map.put("min_member_age", "21");
        map.put("daily_free_likes", "10");
        map.put("require_identity_verification", "false");
        map.put("maintenance_mode", "false");
        map.put("concierge_email", "concierge@letsmeet.com");
        map.put("safety_auto_moderation", "ACTIVE");

        if (platformSettingRepository != null) {
            List<PlatformSetting> list = platformSettingRepository.findAll();
            for (PlatformSetting s : list) {
                map.put(s.getSettingKey(), s.getSettingValue());
            }
        }
        return map;
    }

    @Transactional
    public Map<String, String> updatePlatformSettings(Long adminId, Map<String, String> newSettings) {
        if (platformSettingRepository != null && newSettings != null) {
            for (Map.Entry<String, String> entry : newSettings.entrySet()) {
                PlatformSetting s = platformSettingRepository.findBySettingKey(entry.getKey())
                        .orElseGet(() -> new PlatformSetting(entry.getKey(), entry.getValue(), "PLATFORM", "Configured platform setting"));
                s.setSettingValue(entry.getValue());
                platformSettingRepository.save(s);
            }

            User admin = userRepository.findById(adminId).orElse(null);
            auditLogRepository.save(new AuditLog(admin, "PLATFORM_SETTINGS_UPDATED", "PlatformSetting", 0L,
                    "Updated platform configuration parameters: " + newSettings.keySet(), Severity.HIGH));
        }
        return getPlatformSettings();
    }

    // ─────────────────────────────────────────────────────────────────────────
    // DYNAMIC PLANS & PRICING MANAGEMENT (ADMIN CONTROLS)
    // ─────────────────────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<com.letsmeet.entity.SubscriptionPlan> getAllPlans() {
        if (planRepository == null) return List.of();
        return planRepository.findAllByOrderByDisplayOrderAsc();
    }

    @Transactional(readOnly = true)
    public com.letsmeet.entity.SubscriptionPlan getPlanById(Long id) {
        if (planRepository == null) throw new ResourceNotFoundException("Plan repository not available");
        return planRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Subscription plan not found: " + id));
    }

    @Transactional
    public com.letsmeet.entity.SubscriptionPlan createPlan(Long adminId, com.letsmeet.dto.request.CreateSubscriptionPlanRequest request) {
        if (planRepository == null) throw new ResourceNotFoundException("Plan repository not available");
        String code = request.getCode().toUpperCase().trim().replace(" ", "_");
        if (planRepository.existsByCode(code)) {
            throw new com.letsmeet.exception.BadRequestException("A plan with code '" + code + "' already exists.");
        }

        com.letsmeet.entity.SubscriptionPlan plan = new com.letsmeet.entity.SubscriptionPlan();
        plan.setCode(code);
        plan.setName(request.getName().trim());
        plan.setDescription(request.getDescription());
        plan.setMonthlyPrice(request.getMonthlyPrice());
        plan.setAnnualPrice(request.getAnnualPrice() != null ? request.getAnnualPrice() : request.getMonthlyPrice().multiply(new BigDecimal("10")));
        plan.setDurationDays(request.getDurationDays() != null && request.getDurationDays() > 0 ? request.getDurationDays() : 30);
        plan.setBillingCycle(request.getBillingCycle() != null ? request.getBillingCycle() : "MONTHLY");
        plan.setMaxDailyLikes(request.getMaxDailyLikes() != null ? request.getMaxDailyLikes() : 10);
        plan.setMaxDailyProfiles(request.getMaxDailyProfiles() != null ? request.getMaxDailyProfiles() : 20);
        plan.setIsActive(request.getIsActive() != null ? request.getIsActive() : true);
        plan.setIsPublic(request.getIsPublic() != null ? request.getIsPublic() : true);
        plan.setDisplayOrder(request.getDisplayOrder() != null ? request.getDisplayOrder() : 0);
        plan.setIsFeatured(request.getIsFeatured() != null ? request.getIsFeatured() : false);
        plan.setHasPhotoShield(request.getHasPhotoShield() != null ? request.getHasPhotoShield() : true);
        plan.setHasReadReceipts(request.getHasReadReceipts() != null ? request.getHasReadReceipts() : false);
        plan.setHasConciergeService(request.getHasConciergeService() != null ? request.getHasConciergeService() : false);
        plan.setHasPriorityMatching(request.getHasPriorityMatching() != null ? request.getHasPriorityMatching() : false);
        if (request.getFemaleMonthlyPrice() != null) plan.setFemaleMonthlyPrice(request.getFemaleMonthlyPrice());
        if (request.getFemaleAnnualPrice() != null) plan.setFemaleAnnualPrice(request.getFemaleAnnualPrice());
        plan.setFeatures(request.getFeatures());

        com.letsmeet.entity.SubscriptionPlan saved = planRepository.save(plan);

        User admin = userRepository.findById(adminId).orElse(null);
        auditLogRepository.save(new AuditLog(admin, "PLAN_CREATED", "SubscriptionPlan", saved.getId(),
                "Created new plan: " + saved.getName() + " (" + saved.getCode() + ") at monthly price " + saved.getMonthlyPrice(), Severity.HIGH));

        return saved;
    }

    @Transactional
    public com.letsmeet.entity.SubscriptionPlan updatePlan(Long adminId, Long id, com.letsmeet.dto.request.UpdateSubscriptionPlanRequest request) {
        if (planRepository == null) throw new ResourceNotFoundException("Plan repository not available");
        com.letsmeet.entity.SubscriptionPlan plan = planRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Subscription plan not found: " + id));

        if (request.getCode() != null && !request.getCode().isBlank()) {
            String newCode = request.getCode().toUpperCase().trim().replace(" ", "_");
            if (planRepository.existsByCodeAndIdNot(newCode, id)) {
                throw new com.letsmeet.exception.BadRequestException("Another plan with code '" + newCode + "' already exists.");
            }
            plan.setCode(newCode);
        }

        BigDecimal oldPrice = plan.getMonthlyPrice();
        plan.setName(request.getName().trim());
        plan.setDescription(request.getDescription());
        plan.setMonthlyPrice(request.getMonthlyPrice());
        plan.setAnnualPrice(request.getAnnualPrice() != null ? request.getAnnualPrice() : request.getMonthlyPrice().multiply(new BigDecimal("10")));
        if (request.getFemaleMonthlyPrice() != null) plan.setFemaleMonthlyPrice(request.getFemaleMonthlyPrice());
        if (request.getFemaleAnnualPrice() != null) plan.setFemaleAnnualPrice(request.getFemaleAnnualPrice());
        plan.setDurationDays(request.getDurationDays() != null && request.getDurationDays() > 0 ? request.getDurationDays() : 30);
        if (request.getBillingCycle() != null) plan.setBillingCycle(request.getBillingCycle());
        if (request.getMaxDailyLikes() != null) plan.setMaxDailyLikes(request.getMaxDailyLikes());
        if (request.getMaxDailyProfiles() != null) plan.setMaxDailyProfiles(request.getMaxDailyProfiles());
        if (request.getIsActive() != null) plan.setIsActive(request.getIsActive());
        if (request.getIsPublic() != null) plan.setIsPublic(request.getIsPublic());
        if (request.getDisplayOrder() != null) plan.setDisplayOrder(request.getDisplayOrder());
        if (request.getIsFeatured() != null) plan.setIsFeatured(request.getIsFeatured());
        if (request.getHasPhotoShield() != null) plan.setHasPhotoShield(request.getHasPhotoShield());
        if (request.getHasReadReceipts() != null) plan.setHasReadReceipts(request.getHasReadReceipts());
        if (request.getHasConciergeService() != null) plan.setHasConciergeService(request.getHasConciergeService());
        if (request.getHasPriorityMatching() != null) plan.setHasPriorityMatching(request.getHasPriorityMatching());
        if (request.getFeatures() != null) plan.setFeatures(request.getFeatures());

        com.letsmeet.entity.SubscriptionPlan saved = planRepository.save(plan);

        User admin = userRepository.findById(adminId).orElse(null);
        auditLogRepository.save(new AuditLog(admin, "PLAN_UPDATED", "SubscriptionPlan", saved.getId(),
                "Updated plan " + saved.getCode() + ". Price changed from " + oldPrice + " to " + saved.getMonthlyPrice() + " (existing transactions and subscriptions protected)", Severity.HIGH));

        return saved;
    }

    @Transactional
    public com.letsmeet.entity.SubscriptionPlan togglePlanStatus(Long adminId, Long id, Map<String, Object> updates) {
        if (planRepository == null) throw new ResourceNotFoundException("Plan repository not available");
        com.letsmeet.entity.SubscriptionPlan plan = planRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Subscription plan not found: " + id));

        if (updates.containsKey("isActive")) {
            plan.setIsActive(Boolean.valueOf(String.valueOf(updates.get("isActive"))));
        }
        if (updates.containsKey("isPublic")) {
            plan.setIsPublic(Boolean.valueOf(String.valueOf(updates.get("isPublic"))));
        }
        if (updates.containsKey("isFeatured")) {
            plan.setIsFeatured(Boolean.valueOf(String.valueOf(updates.get("isFeatured"))));
        }
        if (updates.containsKey("displayOrder")) {
            plan.setDisplayOrder(Integer.valueOf(String.valueOf(updates.get("displayOrder"))));
        }

        com.letsmeet.entity.SubscriptionPlan saved = planRepository.save(plan);

        User admin = userRepository.findById(adminId).orElse(null);
        auditLogRepository.save(new AuditLog(admin, "PLAN_STATUS_TOGGLED", "SubscriptionPlan", saved.getId(),
                "Toggled plan attributes for " + saved.getCode() + ": " + updates, Severity.MEDIUM));

        return saved;
    }

    @Transactional
    public void deletePlan(Long adminId, Long id) {
        if (planRepository == null) throw new ResourceNotFoundException("Plan repository not available");
        com.letsmeet.entity.SubscriptionPlan plan = planRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Subscription plan not found: " + id));

        if ("FREE".equalsIgnoreCase(plan.getCode())) {
            throw new com.letsmeet.exception.BadRequestException("The base system Free Tier cannot be deleted.");
        }

        // Soft archive to protect referential and financial integrity of past records
        plan.setIsActive(false);
        plan.setIsPublic(false);
        planRepository.save(plan);

        User admin = userRepository.findById(adminId).orElse(null);
        auditLogRepository.save(new AuditLog(admin, "PLAN_ARCHIVED", "SubscriptionPlan", plan.getId(),
                "Archived plan " + plan.getName() + " (" + plan.getCode() + ")", Severity.HIGH));
    }

    // ─────────────────────────────────────────────────────────────────────────
    // MANUAL MEMBERSHIP OVERRIDE (ADMIN CONTROLS)
    // ─────────────────────────────────────────────────────────────────────────

    @Transactional
    public com.letsmeet.dto.response.SubscriptionResponse grantUserMembership(Long adminId, Long userId, com.letsmeet.dto.request.AdminGrantMembershipRequest request) {
        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new ResourceNotFoundException("Admin not found"));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));

        if (planRepository == null) throw new ResourceNotFoundException("Plan repository not available");
        com.letsmeet.entity.SubscriptionPlan plan;
        if (request.getPlanId() != null) {
            plan = planRepository.findById(request.getPlanId())
                    .orElseThrow(() -> new ResourceNotFoundException("Plan not found: " + request.getPlanId()));
        } else {
            plan = planRepository.findByCode("PREMIUM")
                    .orElseGet(() -> planRepository.findAll().stream()
                            .filter(p -> !"FREE".equalsIgnoreCase(p.getCode()) && !"FREE_TIER".equalsIgnoreCase(p.getCode()))
                            .findFirst()
                            .orElseThrow(() -> new ResourceNotFoundException("Default PREMIUM plan not found")));
        }

        int days = (request.getDurationDays() != null && request.getDurationDays() > 0) ? request.getDurationDays() : 30;

        // Cancel previous active subscription
        subscriptionRepository.findActiveSubscription(userId, LocalDateTime.now()).ifPresent(sub -> {
            sub.setStatus("CANCELLED");
            subscriptionRepository.save(sub);
        });

        LocalDateTime start = LocalDateTime.now();
        LocalDateTime end = start.plusDays(days);

        com.letsmeet.entity.Subscription subscription = new com.letsmeet.entity.Subscription(user, plan, start, end);
        subscription.setStatus("ACTIVE");
        com.letsmeet.entity.Subscription saved = subscriptionRepository.save(subscription);

        // Optionally record offline payment (e.g. QR / WhatsApp offline payment)
        boolean shouldRecordPayment = Boolean.TRUE.equals(request.getRecordOfflinePayment())
                || (request.getAmount() != null && request.getAmount().compareTo(BigDecimal.ZERO) > 0);
        if (shouldRecordPayment) {
            BigDecimal paidAmount = (request.getAmount() != null && request.getAmount().compareTo(BigDecimal.ZERO) > 0)
                    ? request.getAmount()
                    : (plan.getMonthlyPrice() != null ? plan.getMonthlyPrice() : BigDecimal.valueOf(199.00));
            Payment offlinePayment = new Payment(user, saved, paidAmount, "INR", PaymentStatus.VERIFIED);
            String method = (request.getPaymentMethod() != null && !request.getPaymentMethod().isBlank())
                    ? request.getPaymentMethod().trim()
                    : "OFFLINE_QR_WHATSAPP";
            offlinePayment.setProvider(method);
            String ref = (request.getPaymentReference() != null && !request.getPaymentReference().isBlank())
                    ? request.getPaymentReference().trim()
                    : "OFFLINE-WP-" + System.currentTimeMillis();
            offlinePayment.setTransactionId(ref);
            offlinePayment.setCustomerReference(ref);
            offlinePayment.setCompletedAt(LocalDateTime.now());
            paymentRepository.save(offlinePayment);
        }

        auditLogRepository.save(new AuditLog(admin, "ADMIN_MEMBERSHIP_GRANTED", "Subscription", saved.getId(),
                "Granted " + plan.getName() + " (Unlimited Connects) for " + days + " days to user " + user.getEmail()
                        + (request.getPaymentReference() != null ? ". Ref: " + request.getPaymentReference() : "")
                        + (request.getReason() != null ? ". Reason: " + request.getReason() : ""),
                Severity.HIGH));

        if (notificationRepository != null) {
            Notification notif = new Notification();
            notif.setUser(user);
            notif.setType("MEMBERSHIP_ADMIN_GRANTED");
            notif.setTitle("Premium Membership & Unlimited Connects Activated");
            notif.setMessage("Your " + plan.getName() + " membership (" + days + " days, Unlimited Connects) has been activated!");
            notif.setLink("/membership");
            notif.setRead(false);
            notificationRepository.save(notif);
        }

        return mapSubscriptionToResponse(saved);
    }

    @Transactional
    public void revokeUserMembership(Long adminId, Long userId, String reason) {
        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new ResourceNotFoundException("Admin not found"));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));

        com.letsmeet.entity.Subscription subscription = subscriptionRepository.findActiveSubscription(userId, LocalDateTime.now())
                .orElseThrow(() -> new com.letsmeet.exception.BadRequestException("User does not have an active subscription to revoke."));

        subscription.setStatus("CANCELLED");
        subscriptionRepository.save(subscription);

        auditLogRepository.save(new AuditLog(admin, "ADMIN_MEMBERSHIP_REVOKED", "Subscription", subscription.getId(),
                "Revoked active membership for user " + user.getEmail() + ". Reason: " + reason, Severity.HIGH));

        if (notificationRepository != null) {
            Notification notif = new Notification();
            notif.setUser(user);
            notif.setType("MEMBERSHIP_ADMIN_REVOKED");
            notif.setTitle("Membership Revoked");
            notif.setMessage("Your membership privileges have been revoked by administration. Reason: " + (reason != null ? reason : "Administrative review"));
            notif.setLink("/membership");
            notif.setRead(false);
            notificationRepository.save(notif);
        }
    }

    private com.letsmeet.dto.response.SubscriptionResponse mapSubscriptionToResponse(com.letsmeet.entity.Subscription sub) {
        com.letsmeet.dto.response.SubscriptionResponse res = new com.letsmeet.dto.response.SubscriptionResponse();
        res.setId(sub.getId());
        if (sub.getPlan() != null) {
            res.setPlanId(sub.getPlan().getId());
            res.setPlanName(sub.getPlan().getName());
            res.setPlanCode(sub.getPlan().getCode());
            res.setPrice(sub.getPlan().getMonthlyPrice());
        }
        res.setStatus(sub.getStatus());
        res.setActive("ACTIVE".equalsIgnoreCase(sub.getStatus()));
        res.setCurrentPeriodStart(sub.getCurrentPeriodStart());
        res.setCurrentPeriodEnd(sub.getCurrentPeriodEnd());
        return res;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // CSV EXPORT SUITE
    // ─────────────────────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public String exportUsersCsv() {
        List<User> users = userRepository.findAll();
        StringBuilder sb = new StringBuilder();
        sb.append("User ID,Full Name,Email,Phone,Status,Verified,Created At\n");
        for (User u : users) {
            sb.append(u.getId()).append(",")
              .append("\"").append(escapeCsv(u.getFullName())).append("\",")
              .append("\"").append(escapeCsv(u.getEmail())).append("\",")
              .append("\"").append(escapeCsv(u.getPhoneNumber() != null ? u.getPhoneNumber() : "")).append("\",")
              .append(u.getStatus()).append(",")
              .append(u.isVerified()).append(",")
              .append(u.getCreatedAt()).append("\n");
        }
        return sb.toString();
    }

    @Transactional(readOnly = true)
    public String exportPaymentsCsv() {
        List<com.letsmeet.entity.Payment> payments = paymentRepository.findAll();
        StringBuilder sb = new StringBuilder();
        sb.append("Payment ID,User ID,User Email,Amount,Currency,Status,Provider,Provider Order ID,Provider Payment ID,Created At\n");
        for (com.letsmeet.entity.Payment p : payments) {
            sb.append(p.getId()).append(",")
              .append(p.getUser() != null ? p.getUser().getId() : "").append(",")
              .append("\"").append(p.getUser() != null ? escapeCsv(p.getUser().getEmail()) : "").append("\",")
              .append(p.getAmount()).append(",")
              .append(p.getCurrency()).append(",")
              .append(p.getStatus()).append(",")
              .append(p.getProvider()).append(",")
              .append("\"").append(escapeCsv(p.getProviderOrderId() != null ? p.getProviderOrderId() : "")).append("\",")
              .append("\"").append(escapeCsv(p.getProviderPaymentId() != null ? p.getProviderPaymentId() : "")).append("\",")
              .append(p.getCreatedAt()).append("\n");
        }
        return sb.toString();
    }

    @Transactional(readOnly = true)
    public String exportAuditLogsCsv() {
        List<AuditLog> logs = auditLogRepository.findAll();
        StringBuilder sb = new StringBuilder();
        sb.append("Log ID,Admin ID,Action,Target Entity,Target ID,Change Summary,IP Address,Created At\n");
        for (AuditLog l : logs) {
            sb.append(l.getId()).append(",")
              .append(l.getAdminId()).append(",")
              .append("\"").append(escapeCsv(l.getAction())).append("\",")
              .append("\"").append(escapeCsv(l.getTargetEntity())).append("\",")
              .append(l.getTargetId()).append(",")
              .append("\"").append(escapeCsv(l.getChangeSummary())).append("\",")
              .append("\"").append(escapeCsv(l.getIpAddress() != null ? l.getIpAddress() : "")).append("\",")
              .append(l.getCreatedAt()).append("\n");
        }
        return sb.toString();
    }

    @Transactional(readOnly = true)
    public String exportMeetupsCsv() {
        StringBuilder sb = new StringBuilder();
        sb.append("Meetup ID,Title,Category,Status,City,Start Time,Capacity,Created At\n");
        if (meetupRepository != null) {
            List<com.letsmeet.entity.Meetup> meetups = meetupRepository.findAll();
            for (com.letsmeet.entity.Meetup m : meetups) {
                sb.append(m.getId()).append(",")
                  .append("\"").append(escapeCsv(m.getTitle())).append("\",")
                  .append("\"").append(escapeCsv(m.getCategoryCode() != null ? m.getCategoryCode() : "")).append("\",")
                  .append(m.getStatus()).append(",")
                  .append("\"").append(escapeCsv(m.getCity() != null ? m.getCity() : "")).append("\",")
                  .append(m.getStartDateTime()).append(",")
                  .append(m.getTotalCapacity()).append(",")
                  .append(m.getCreatedAt()).append("\n");
            }
        }
        return sb.toString();
    }

    private String escapeCsv(String val) {
        if (val == null) return "";
        return val.replace("\"", "\"\"");
    }
}
