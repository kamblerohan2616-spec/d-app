package com.amoria.service;

import com.amoria.dto.request.DateFeedbackRequest;
import com.amoria.dto.request.ProposeDateRequest;
import com.amoria.dto.request.RespondDateRequest;
import com.amoria.dto.response.DatePlanResponse;
import com.amoria.entity.DatePlan;
import com.amoria.entity.Match;
import com.amoria.entity.Notification;
import com.amoria.entity.User;
import com.amoria.entity.enums.UserStatus;
import com.amoria.exception.BadRequestException;
import com.amoria.exception.ForbiddenException;
import com.amoria.exception.ResourceNotFoundException;
import com.amoria.repository.BlockRepository;
import com.amoria.repository.DatePlanRepository;
import com.amoria.repository.MatchRepository;
import com.amoria.repository.NotificationRepository;
import com.amoria.repository.UserRepository;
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
                .orElseThrow(() -> new ResourceNotFoundException("Member not found"));
        if (Boolean.TRUE.equals(user.isDeleted()) || user.getStatus() == UserStatus.BANNED || user.getStatus() == UserStatus.SUSPENDED) {
            throw new ForbiddenException("Account is not active.");
        }
        return user;
    }

    @Transactional
    public DatePlanResponse proposeDate(Long userId, ProposeDateRequest req) {
        User caller = validateActiveUser(userId);

        Match match = matchRepository.findById(req.getMatchId())
                .orElseThrow(() -> new ResourceNotFoundException("Match not found"));

        if (!match.getUserOne().getId().equals(userId) && !match.getUserTwo().getId().equals(userId)) {
            throw new ForbiddenException("You are not a participant in this connection.");
        }

        User partner = match.getOtherUser(userId);
        if (Boolean.TRUE.equals(partner.isDeleted()) || partner.getStatus() == UserStatus.BANNED || partner.getStatus() == UserStatus.SUSPENDED) {
            throw new ForbiddenException("Connection partner is unavailable.");
        }

        if (blockRepository.isBlocked(userId, partner.getId()) || blockRepository.isBlocked(partner.getId(), userId)) {
            throw new ForbiddenException("Cannot schedule a date with this member.");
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
        // PENDING -> ACCEPTED, DECLINED, RESCHEDULE, CANCELLED
        // RESCHEDULE -> ACCEPTED, DECLINED, CANCELLED
        String currentStatus = plan.getStatus();
        if ("CANCELLED".equals(currentStatus) || "DECLINED".equals(currentStatus) || "COMPLETED".equals(currentStatus)) {
            throw new BadRequestException("Cannot respond to a date that is already " + currentStatus);
        }

        String targetStatus = req.getStatus() != null ? req.getStatus().trim().toUpperCase() : "ACCEPTED";
        if (!targetStatus.equals("ACCEPTED") && !targetStatus.equals("DECLINED") && !targetStatus.equals("RESCHEDULE")) {
            throw new BadRequestException("Status must be ACCEPTED, DECLINED, or RESCHEDULE");
        }

        plan.setStatus(targetStatus.equals("RESCHEDULE") ? "PENDING" : targetStatus);
        if (req.getCounterSuggestion() != null) {
            plan.setCounterSuggestion(req.getCounterSuggestion());
        }
        DatePlan saved = datePlanRepository.save(plan);

        // Notify other user
        Long otherUserId = plan.getProposerId().equals(userId) ? plan.getRecipientId() : plan.getProposerId();
        userRepository.findById(otherUserId).ifPresent(otherUser -> {
            Notification notification = new Notification();
            notification.setUser(otherUser);
            notification.setType("DATE_STATUS");
            notification.setTitle("Date Invitation Update");
            notification.setMessage("Your date invitation is now " + targetStatus.toLowerCase() + ".");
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

        // Only ACCEPTED dates can be marked COMPLETED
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

        if ("CANCELLED".equals(plan.getStatus()) || "DECLINED".equals(plan.getStatus())) {
            throw new BadRequestException("Cannot submit feedback for a date that was " + plan.getStatus());
        }

        if (plan.getProposerId().equals(userId)) {
            plan.setProposerFeedback(req.getFeedback());
            plan.setProposerNotes(req.getPrivateNotes());
        } else {
            plan.setRecipientFeedback(req.getFeedback());
            plan.setRecipientNotes(req.getPrivateNotes());
        }

        // Auto mark complete if both agreed or feedback is logged
        if ("ACCEPTED".equals(plan.getStatus())) {
            plan.setStatus("COMPLETED");
        }

        DatePlan saved = datePlanRepository.save(plan);
        return DatePlanResponse.fromEntity(saved, userId);
    }

    @Transactional(readOnly = true)
    public List<DatePlanResponse> getMyDates(Long userId) {
        validateActiveUser(userId);
        return datePlanRepository.findAllForUser(userId).stream()
                .map(d -> DatePlanResponse.fromEntity(d, userId))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public DatePlanResponse getLatestDateForMatch(Long userId, Long matchId) {
        validateActiveUser(userId);

        Match match = matchRepository.findById(matchId)
                .orElseThrow(() -> new ResourceNotFoundException("Match not found"));

        if (!match.getUserOne().getId().equals(userId) && !match.getUserTwo().getId().equals(userId)) {
            throw new ForbiddenException("You are not a participant in this connection.");
        }

        return datePlanRepository.findTopByMatchIdOrderByCreatedAtDesc(matchId)
                .map(d -> DatePlanResponse.fromEntity(d, userId))
                .orElse(null);
    }
}