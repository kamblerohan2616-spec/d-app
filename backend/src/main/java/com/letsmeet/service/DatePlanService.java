package com.letsmeet.service;

import com.letsmeet.dto.request.DateFeedbackRequest;
import com.letsmeet.dto.request.ProposeDateRequest;
import com.letsmeet.dto.request.RespondDateRequest;
import com.letsmeet.dto.response.DatePlanResponse;
import com.letsmeet.entity.DatePlan;
import com.letsmeet.entity.Match;
import com.letsmeet.entity.Notification;
import com.letsmeet.entity.User;
import com.letsmeet.entity.enums.UserStatus;
import com.letsmeet.exception.BadRequestException;
import com.letsmeet.exception.ForbiddenException;
import com.letsmeet.exception.ResourceNotFoundException;
import com.letsmeet.repository.BlockRepository;
import com.letsmeet.repository.DatePlanRepository;
import com.letsmeet.repository.MatchRepository;
import com.letsmeet.repository.NotificationRepository;
import com.letsmeet.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class DatePlanService {

    private final DatePlanRepository datePlanRepository;
    private final MatchRepository matchRepository;
    private final UserRepository userRepository;
    private final BlockRepository blockRepository;
    private final NotificationRepository notificationRepository;

    public DatePlanService(DatePlanRepository datePlanRepository,
                           MatchRepository matchRepository,
                           UserRepository userRepository,
                           BlockRepository blockRepository,
                           NotificationRepository notificationRepository) {
        this.datePlanRepository = datePlanRepository;
        this.matchRepository = matchRepository;
        this.userRepository = userRepository;
        this.blockRepository = blockRepository;
        this.notificationRepository = notificationRepository;
    }

    private User validateActiveUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (user.isDeleted() || user.getStatus() == UserStatus.BANNED || user.getStatus() == UserStatus.SUSPENDED) {
            throw new ForbiddenException("Account is not active.");
        }
        return user;
    }

    @Transactional
    public DatePlanResponse proposeDate(Long userId, ProposeDateRequest req) {
        User caller = validateActiveUser(userId);

        Match match = matchRepository.findById(req.getMatchId())
                .orElseThrow(() -> new ResourceNotFoundException("Match not found"));

        if (!match.getUser1().getId().equals(userId) && !match.getUser2().getId().equals(userId)) {
            throw new ForbiddenException("Unauthorized to schedule date for this match.");
        }

        if (!match.isActive()) {
            throw new BadRequestException("Cannot propose a date for an inactive match.");
        }

        User partner = match.getUser1().getId().equals(userId) ? match.getUser2() : match.getUser1();

        // Safety: Block verification
        if (blockRepository.isBlocked(userId, partner.getId()) || blockRepository.isBlocked(partner.getId(), userId)) {
            throw new ForbiddenException("Unable to coordinate dates due to active safety restrictions.");
        }

        DatePlan plan = new DatePlan(
                match.getId(),
                userId,
                partner.getId(),
                req.getProposedDate(),
                req.getProposedTime(),
                req.getLocation(),
                req.getDateType(),
                req.getNotes()
        );

        DatePlan saved = datePlanRepository.save(plan);

        // Notify partner
        String proposerName = caller.getProfile() != null ? caller.getProfile().getFirstName() : "Your match";
        Notification notification = new Notification();
        notification.setUser(partner);
        notification.setType("DATE_INVITE");
        notification.setTitle("First Date Invitation");
        notification.setMessage(proposerName + " invited you for a " + (req.getDateType() != null ? req.getDateType().toLowerCase() : "date") + "!");
        notification.setLink("/dates");
        notification.setRead(false);
        notificationRepository.save(notification);

        return DatePlanResponse.fromEntity(saved, userId);
    }

    @Transactional
    public DatePlanResponse respondToDate(Long userId, Long datePlanId, RespondDateRequest req) {
        validateActiveUser(userId);

        DatePlan plan = datePlanRepository.findById(datePlanId)
                .orElseThrow(() -> new ResourceNotFoundException("Date plan not found"));

        if (!plan.getRecipientId().equals(userId) && !plan.getProposerId().equals(userId)) {
            throw new ForbiddenException("Unauthorized to modify this date plan.");
        }

        // Strict state transitions:
        // PENDING -> ACCEPTED, DECLINED, RESCHEDULE_REQUESTED, CANCELLED
        // RESCHEDULE_REQUESTED -> ACCEPTED, DECLINED, RESCHEDULE_REQUESTED, CANCELLED
        String currentStatus = plan.getStatus();
        if ("CANCELLED".equals(currentStatus) || "DECLINED".equals(currentStatus) || "COMPLETED".equals(currentStatus)) {
            throw new BadRequestException("Cannot respond to a date that is already " + currentStatus);
        }

        String targetStatus = req.getStatus() != null ? req.getStatus().trim().toUpperCase() : "ACCEPTED";
        if (!targetStatus.equals("ACCEPTED") && !targetStatus.equals("DECLINED") &&
            !targetStatus.equals("RESCHEDULE") && !targetStatus.equals("RESCHEDULE_REQUESTED")) {
            throw new BadRequestException("Status must be ACCEPTED, DECLINED, or RESCHEDULE_REQUESTED");
        }

        if (targetStatus.equals("RESCHEDULE") || targetStatus.equals("RESCHEDULE_REQUESTED")) {
            plan.setStatus("RESCHEDULE_REQUESTED");
            if (req.getCounterSuggestion() != null && !req.getCounterSuggestion().isBlank()) {
                plan.setCounterSuggestion(req.getCounterSuggestion().trim());
            }
        } else {
            plan.setStatus(targetStatus);
            if (req.getCounterSuggestion() != null) {
                plan.setCounterSuggestion(req.getCounterSuggestion());
            }
        }

        DatePlan saved = datePlanRepository.save(plan);

        // Notify other user
        Long otherUserId = plan.getProposerId().equals(userId) ? plan.getRecipientId() : plan.getProposerId();
        userRepository.findById(otherUserId).ifPresent(otherUser -> {
            Notification notification = new Notification();
            notification.setUser(otherUser);
            notification.setType("DATE_STATUS");
            notification.setTitle("Date Invitation Update");
            String displayStatus = plan.getStatus().equals("RESCHEDULE_REQUESTED") ? "reschedule request" : plan.getStatus().toLowerCase();
            notification.setMessage("Your date invitation is now " + displayStatus + ".");
            notification.setLink("/dates");
            notification.setRead(false);
            notificationRepository.save(notification);
        });

        return DatePlanResponse.fromEntity(saved, userId);
    }

    @Transactional
    public DatePlanResponse cancelDate(Long userId, Long datePlanId) {
        validateActiveUser(userId);

        DatePlan plan = datePlanRepository.findById(datePlanId)
                .orElseThrow(() -> new ResourceNotFoundException("Date plan not found"));

        if (!plan.getRecipientId().equals(userId) && !plan.getProposerId().equals(userId)) {
            throw new ForbiddenException("Unauthorized to cancel this date plan.");
        }

        String currentStatus = plan.getStatus();
        if ("CANCELLED".equals(currentStatus) || "DECLINED".equals(currentStatus) || "COMPLETED".equals(currentStatus)) {
            throw new BadRequestException("Cannot cancel a date with status: " + currentStatus);
        }

        plan.setStatus("CANCELLED");
        DatePlan saved = datePlanRepository.save(plan);
        return DatePlanResponse.fromEntity(saved, userId);
    }

    @Transactional
    public DatePlanResponse completeDate(Long userId, Long datePlanId) {
        validateActiveUser(userId);

        DatePlan plan = datePlanRepository.findById(datePlanId)
                .orElseThrow(() -> new ResourceNotFoundException("Date plan not found"));

        if (!plan.getRecipientId().equals(userId) && !plan.getProposerId().equals(userId)) {
            throw new ForbiddenException("Unauthorized to complete this date plan.");
        }

        // Only ACCEPTED dates can transition to COMPLETED
        if (!"ACCEPTED".equals(plan.getStatus())) {
            throw new BadRequestException("Only ACCEPTED dates can transition to COMPLETED. Current status: " + plan.getStatus());
        }

        plan.setStatus("COMPLETED");
        DatePlan saved = datePlanRepository.save(plan);
        return DatePlanResponse.fromEntity(saved, userId);
    }

    @Transactional
    public DatePlanResponse submitFeedback(Long userId, Long datePlanId, DateFeedbackRequest req) {
        validateActiveUser(userId);

        DatePlan plan = datePlanRepository.findById(datePlanId)
                .orElseThrow(() -> new ResourceNotFoundException("Date plan not found"));

        if (!plan.getRecipientId().equals(userId) && !plan.getProposerId().equals(userId)) {
            throw new ForbiddenException("Unauthorized to provide feedback on this date plan.");
        }

        // Date must be COMPLETED before submitting private reflection
        if (!"COMPLETED".equals(plan.getStatus())) {
            throw new BadRequestException("Date must be marked as COMPLETED before submitting private reflection. Current status: " + plan.getStatus());
        }

        if (plan.getProposerId().equals(userId)) {
            plan.setProposerFeedback(req.getFeedback());
            plan.setProposerNotes(req.getPrivateNotes());
        } else {
            plan.setRecipientFeedback(req.getFeedback());
            plan.setRecipientNotes(req.getPrivateNotes());
        }

        DatePlan saved = datePlanRepository.save(plan);
        return DatePlanResponse.fromEntity(saved, userId);
    }

    @Transactional(readOnly = true)
    public List<DatePlanResponse> getMyDates(Long userId) {
        validateActiveUser(userId);
        List<DatePlan> dates = datePlanRepository.findAllForUser(userId);
        return dates.stream()
                .map(d -> DatePlanResponse.fromEntity(d, userId))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public DatePlanResponse getLatestDateForMatch(Long userId, Long matchId) {
        validateActiveUser(userId);

        Match match = matchRepository.findById(matchId)
                .orElseThrow(() -> new ResourceNotFoundException("Match not found"));

        if (!match.getUser1().getId().equals(userId) && !match.getUser2().getId().equals(userId)) {
            throw new ForbiddenException("Unauthorized to view date plans for this match.");
        }

        return datePlanRepository.findTopByMatchIdOrderByCreatedAtDesc(matchId)
                .map(d -> DatePlanResponse.fromEntity(d, userId))
                .orElse(null);
    }
}
