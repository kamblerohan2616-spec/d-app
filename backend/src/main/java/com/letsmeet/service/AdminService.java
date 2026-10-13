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

    
    @org.springframework.beans.factory.annotation.Autowired(required = false)
    public void setPlatformSettingRepository(PlatformSettingRepository platformSettingRepository) {
        this.platformSettingRepository = platformSettingRepository;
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

    @Transactional(readOnly = true)
    public Page<UserProfileResponse> getUsers(Pageable pageable) {
        return userRepository.findAll(pageable).map(user -> {
            UserProfile profile = profileRepository.findByUserId(user.getId()).orElse(null);
            UserPreference preference = preferenceRepository.findByUserId(user.getId()).orElse(null);
            return authService.mapToUserProfileResponse(user, profile, preference);
        });
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getUserById(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
        UserProfile profile = profileRepository.findByUserId(userId).orElse(null);
        UserPreference preference = preferenceRepository.findByUserId(userId).orElse(null);
        return authService.mapToUserProfileResponse(user, profile, preference);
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
}
