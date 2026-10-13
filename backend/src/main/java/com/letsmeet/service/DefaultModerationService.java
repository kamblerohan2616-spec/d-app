package com.letsmeet.service;

import com.letsmeet.dto.request.ModerationActionRequest;
import com.letsmeet.entity.*;
import com.letsmeet.entity.enums.ModerationAction;
import com.letsmeet.entity.enums.UserStatus;
import com.letsmeet.exception.BadRequestException;
import com.letsmeet.exception.ResourceNotFoundException;
import com.letsmeet.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.regex.Pattern;

@Service
public class DefaultModerationService implements ModerationService {

    private final UserRepository userRepository;
    private final UserProfileRepository profileRepository;
    private final ModerationLogRepository moderationLogRepository;
    private final ReportRepository reportRepository;
    private final UserPhotoRepository photoRepository;

    private static final List<String> SPAM_TERMS = Arrays.asList(
            "telegram", "whatsapp", "crypto", "bitcoin", "investment", "cashapp", "paypal", "sugar baby", "sugar daddy"
    );

    private static final Pattern PHONE_PATTERN = Pattern.compile("(\\+?[0-9][0-9\\s-]{8,}[0-9])");
    private static final Pattern URL_PATTERN = Pattern.compile("(https?://[\\w.-]+(?:\\.[a-z]{2,})+[/\\w.-]*)", Pattern.CASE_INSENSITIVE);

    public DefaultModerationService(UserRepository userRepository,
                                  UserProfileRepository profileRepository,
                                  ModerationLogRepository moderationLogRepository,
                                  ReportRepository reportRepository,
                                  UserPhotoRepository photoRepository) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.moderationLogRepository = moderationLogRepository;
        this.reportRepository = reportRepository;
        this.photoRepository = photoRepository;
    }

    @Override
    public ModerationResult moderateProfile(UserProfile profile) {
        List<String> reasons = new ArrayList<>();
        if (profile == null) return new ModerationResult(false, "LOW", reasons);

        String bio = profile.getBio() != null ? profile.getBio().toLowerCase() : "";
        for (String term : SPAM_TERMS) {
            if (bio.contains(term)) {
                reasons.add("Profile contains high-risk solicitation keyword: " + term);
            }
        }

        if (PHONE_PATTERN.matcher(bio).find()) {
            reasons.add("Profile appears to contain off-platform phone contact details in bio");
        }

        if (URL_PATTERN.matcher(bio).find()) {
            reasons.add("Profile contains external link/URL");
        }

        boolean flagged = !reasons.isEmpty();
        String riskLevel = reasons.size() >= 2 ? "HIGH" : (flagged ? "MEDIUM" : "LOW");
        return new ModerationResult(flagged, riskLevel, reasons);
    }

    @Override
    public ModerationResult moderateMessage(String messageText) {
        List<String> reasons = new ArrayList<>();
        if (messageText == null || messageText.isBlank()) {
            return new ModerationResult(false, "LOW", reasons);
        }

        String lower = messageText.toLowerCase();
        for (String term : SPAM_TERMS) {
            if (lower.contains(term)) {
                reasons.add("Message mentions solicitation or commercial term: " + term);
            }
        }

        if (URL_PATTERN.matcher(messageText).find()) {
            reasons.add("Message contains external web link");
        }

        boolean flagged = !reasons.isEmpty();
        String riskLevel = reasons.size() >= 2 ? "HIGH" : (flagged ? "MEDIUM" : "LOW");
        return new ModerationResult(flagged, riskLevel, reasons);
    }

    @Override
    public ModerationResult moderatePhoto(UserPhoto photo) {
        List<String> reasons = new ArrayList<>();
        return new ModerationResult(false, "LOW", reasons);
    }

    @Override
    public ModerationRisk calculateRisk(User user) {
        if (user == null) return new ModerationRisk(0, "LOW", List.of());
        int score = 0;
        List<String> factors = new ArrayList<>();

        long reportCount = reportRepository.countByReportedId(user.getId());
        if (reportCount > 0) {
            score += Math.min(50, (int) (reportCount * 20));
            factors.add("User has " + reportCount + " member safety report(s)");
        }

        if (user.getProfile() != null) {
            ModerationResult bioCheck = moderateProfile(user.getProfile());
            if (bioCheck.isFlagged()) {
                score += 30;
                factors.addAll(bioCheck.getReasons());
            }
        }

        if (!user.isVerified()) {
            score += 10;
            factors.add("Account has not completed identity review");
        }

        String riskLevel = score >= 50 ? "HIGH" : (score >= 25 ? "MEDIUM" : "LOW");
        return new ModerationRisk(Math.min(100, score), riskLevel, factors);
    }

    @Override
    @Transactional
    public ModerationLog executeModerationAction(Long adminId, ModerationActionRequest request) {
        ModerationAction action = request.getAction();
        if (action == null) {
            throw new BadRequestException("Moderation action is required");
        }

        if ("USER".equalsIgnoreCase(request.getTargetType())) {
            User targetUser = userRepository.findById(request.getTargetId())
                    .orElseThrow(() -> new ResourceNotFoundException("Target member not found"));

            switch (action) {
                case BAN:
                    targetUser.setStatus(UserStatus.BANNED);
                    break;
                case SUSPEND:
                case RESTRICT:
                    targetUser.setStatus(UserStatus.SUSPENDED);
                    break;
                case WARN:
                    // Log warning without status change
                    break;
                case REQUIRE_VERIFICATION:
                    targetUser.setIdentityVerified(false);
                    break;
                default:
                    break;
            }
            userRepository.save(targetUser);
        } else if ("PHOTO".equalsIgnoreCase(request.getTargetType())) {
            if (action == ModerationAction.REMOVE_CONTENT) {
                photoRepository.findById(request.getTargetId()).ifPresent(photoRepository::delete);
            }
        }

        ModerationLog log = new ModerationLog(
                request.getTargetType().toUpperCase(),
                request.getTargetId(),
                action,
                request.getReason(),
                adminId
        );
        return moderationLogRepository.save(log);
    }
}
