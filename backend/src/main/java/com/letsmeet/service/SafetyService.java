package com.letsmeet.service;

import com.letsmeet.dto.request.ReportRequest;
import com.letsmeet.dto.request.VerificationSubmitRequest;
import com.letsmeet.dto.response.SafetyBlockedUserResponse;
import com.letsmeet.entity.AuditLog;
import com.letsmeet.entity.Block;
import com.letsmeet.entity.Report;
import com.letsmeet.entity.User;
import com.letsmeet.entity.UserProfile;
import com.letsmeet.entity.UserVerification;
import com.letsmeet.entity.enums.ReportCategory;
import com.letsmeet.entity.enums.Severity;
import com.letsmeet.entity.enums.UserStatus;
import com.letsmeet.entity.enums.VerificationStatus;
import com.letsmeet.exception.BadRequestException;
import com.letsmeet.exception.ResourceNotFoundException;
import com.letsmeet.repository.AuditLogRepository;
import com.letsmeet.repository.BlockRepository;
import com.letsmeet.repository.MatchRepository;
import com.letsmeet.repository.ReportRepository;
import com.letsmeet.repository.UserProfileRepository;
import com.letsmeet.repository.UserRepository;
import com.letsmeet.repository.UserVerificationRepository;
import com.letsmeet.service.verification.IdentityVerificationProvider;
import com.letsmeet.service.verification.VerificationProviderResult;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class SafetyService {

    private final UserRepository userRepository;
    private final UserProfileRepository profileRepository;
    private final BlockRepository blockRepository;
    private final ReportRepository reportRepository;
    private final UserVerificationRepository verificationRepository;
    private final MatchRepository matchRepository;
    private final AuditLogRepository auditLogRepository;
    private final IdentityVerificationProvider verificationProvider;

    public SafetyService(UserRepository userRepository,
                         UserProfileRepository profileRepository,
                         BlockRepository blockRepository,
                         ReportRepository reportRepository,
                         UserVerificationRepository verificationRepository,
                         MatchRepository matchRepository,
                         AuditLogRepository auditLogRepository,
                         IdentityVerificationProvider verificationProvider) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.blockRepository = blockRepository;
        this.reportRepository = reportRepository;
        this.verificationRepository = verificationRepository;
        this.matchRepository = matchRepository;
        this.auditLogRepository = auditLogRepository;
        this.verificationProvider = verificationProvider;
    }

    @Transactional
    public void blockUser(Long currentUserId, Long targetUserId, String reason) {
        if (currentUserId.equals(targetUserId)) {
            throw new BadRequestException("You cannot block yourself.");
        }

        User blocker = userRepository.findById(currentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        User blocked = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Target user not found"));

        if (!blockRepository.isBlocked(currentUserId, targetUserId)) {
            Block block = new Block(blocker, blocked, reason != null ? reason : "Member preference");
            blockRepository.save(block);

            // Deactivate existing match if present
            matchRepository.findBetweenUsers(currentUserId, targetUserId).ifPresent(match -> {
                match.setActive(false);
                matchRepository.save(match);
            });

            // Log security audit
            auditLogRepository.save(new AuditLog(blocker, "USER_BLOCKED", "User", blocked.getId(),
                    "Blocked user ID " + blocked.getId(), Severity.MEDIUM));
        }
    }

    @Transactional
    public void unblockUser(Long currentUserId, Long targetUserId) {
        blockRepository.deleteByBlockerIdAndBlockedId(currentUserId, targetUserId);
    }

    @Transactional(readOnly = true)
    public List<SafetyBlockedUserResponse> getBlockedUsers(Long currentUserId) {
        List<Block> blocks = blockRepository.findByBlockerId(currentUserId);
        List<SafetyBlockedUserResponse> list = new ArrayList<>();

        for (Block b : blocks) {
            User blockedUser = b.getBlocked();
            UserProfile profile = profileRepository.findByUserId(blockedUser.getId()).orElse(null);

            SafetyBlockedUserResponse item = new SafetyBlockedUserResponse(
                    b.getId(),
                    blockedUser.getId(),
                    blockedUser.getFullName(),
                    profile != null ? profile.getPrimaryPhotoUrl() : null,
                    b.getReason(),
                    b.getCreatedAt()
            );
            list.add(item);
        }

        return list;
    }

    @Transactional
    public void reportUser(Long reporterId, ReportRequest request) {
        if (reporterId.equals(request.getReportedUserId())) {
            throw new BadRequestException("You cannot report yourself.");
        }

        User reporter = userRepository.findById(reporterId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        User reportedUser = userRepository.findById(request.getReportedUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Reported user not found"));

        ReportCategory category = request.getCategory() != null ? request.getCategory() : ReportCategory.OTHER;

        Report report = new Report(reporter, reportedUser, category, request.getReason());
        reportRepository.save(report);

        auditLogRepository.save(new AuditLog(reporter, "USER_REPORTED", "Report", report.getId(),
                "Report submitted for user ID " + reportedUser.getId() + " Category: " + category, Severity.HIGH));
    }

    @Transactional
    public void submitVerification(Long userId, VerificationSubmitRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (user.isVerified()) {
            throw new BadRequestException("Member is already identity verified.");
        }

        // Delegate to pluggable verification provider
        VerificationProviderResult docResult = verificationProvider.verifyDocument(
                request.getDocumentUrl(), request.getVerificationType()
        );

        UserVerification verification = new UserVerification(user, request.getVerificationType(), request.getDocumentUrl());
        verification.setProviderName(verificationProvider.getProviderName());
        verification.setProviderReference(docResult.getProviderReference());

        // Liveness score is strictly from provider (never trusted from client input)
        if (docResult.getConfidenceScore() != null) {
            verification.setSelfieLivenessScore(docResult.getConfidenceScore());
        }

        // Status strictly remains PENDING for manual admin verification
        verification.setStatus(VerificationStatus.PENDING);
        verificationRepository.save(verification);

        user.setStatus(UserStatus.PENDING_VERIFICATION);
        userRepository.save(user);

        auditLogRepository.save(new AuditLog(user, "VERIFICATION_SUBMITTED", "UserVerification",
                verification.getId(), "Verification submitted: " + request.getVerificationType() + " Provider: " + verificationProvider.getProviderName(), Severity.LOW));
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getVerificationStatus(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Optional<UserVerification> latestOpt = verificationRepository.findFirstByUserIdOrderByCreatedAtDesc(userId);

        Map<String, Object> statusMap = new HashMap<>();
        statusMap.put("isVerified", user.isVerified());
        statusMap.put("userStatus", user.getStatus().name());

        if (latestOpt.isPresent()) {
            UserVerification latest = latestOpt.get();
            statusMap.put("latestVerificationId", latest.getId());
            statusMap.put("latestStatus", latest.getStatus().name());
            statusMap.put("verificationType", latest.getVerificationType());
            statusMap.put("submittedAt", latest.getCreatedAt());
            statusMap.put("reviewedAt", latest.getReviewedAt());
            statusMap.put("rejectionReason", latest.getRejectionReason());
            statusMap.put("providerName", latest.getProviderName());
        } else {
            statusMap.put("latestStatus", user.isVerified() ? "VERIFIED" : "NONE");
        }

        return statusMap;
    }
}
