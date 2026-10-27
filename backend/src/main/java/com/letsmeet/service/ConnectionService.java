package com.letsmeet.service;

import com.letsmeet.dto.request.SendConnectionRequest;
import com.letsmeet.dto.response.ConnectionResponse;
import com.letsmeet.dto.response.ConnectionUsageResponse;
import com.letsmeet.entity.ConnectionRequest;
import com.letsmeet.entity.Subscription;
import com.letsmeet.entity.User;
import com.letsmeet.exception.BadRequestException;
import com.letsmeet.exception.ConflictException;
import com.letsmeet.exception.ForbiddenException;
import com.letsmeet.exception.ResourceNotFoundException;
import com.letsmeet.repository.BlockRepository;
import com.letsmeet.repository.ConnectionRequestRepository;
import com.letsmeet.repository.SubscriptionRepository;
import com.letsmeet.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class ConnectionService {

    private final ConnectionRequestRepository connectionRequestRepository;
    private final UserRepository userRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final BlockRepository blockRepository;
    private final InteractionService interactionService;

    public ConnectionService(ConnectionRequestRepository connectionRequestRepository,
                             UserRepository userRepository,
                             SubscriptionRepository subscriptionRepository,
                             BlockRepository blockRepository,
                             InteractionService interactionService) {
        this.connectionRequestRepository = connectionRequestRepository;
        this.userRepository = userRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.blockRepository = blockRepository;
        this.interactionService = interactionService;
    }

    @Transactional(readOnly = true)
    public ConnectionUsageResponse getConnectionUsage(Long userId) {
        if (userId == null) {
            return new ConnectionUsageResponse(5, 0, 5,
                    new ConnectionUsageResponse.MembershipInfo("FREE", "ACTIVE", false));
        }

        User currentUser = userRepository.findById(userId).orElse(null);
        boolean isAdmin = currentUser != null && currentUser.getRoles().stream()
                .anyMatch(r -> "ROLE_ADMIN".equals(r.getName()) || "ROLE_SUPER_ADMIN".equals(r.getName()));

        if (isAdmin) {
            return new ConnectionUsageResponse(9999, 0, 9999,
                    new ConnectionUsageResponse.MembershipInfo("ADMIN_VIP", "ACTIVE", true));
        }

        Optional<Subscription> activeSub = subscriptionRepository.findActiveSubscription(userId, LocalDateTime.now());
        boolean isPremium = activeSub.isPresent() &&
                activeSub.get().getPlan() != null &&
                !"FREE".equalsIgnoreCase(activeSub.get().getPlan().getCode());

        long used = connectionRequestRepository.countBySenderId(userId);
        int freeLimit = 5;
        int remaining = isPremium ? 9999 : Math.max(0, freeLimit - (int) used);

        String planCode = isPremium ? activeSub.get().getPlan().getCode() : "FREE";
        String status = "ACTIVE";
        if (isPremium) {
            status = activeSub.get().getStatus();
        } else {
            Optional<Subscription> pendingSub = subscriptionRepository.findFirstByUserIdAndStatusOrderByCreatedAtDesc(userId, "PENDING_VERIFICATION");
            if (pendingSub.isPresent()) {
                status = "PENDING_VERIFICATION";
            }
        }

        ConnectionUsageResponse.MembershipInfo membership = new ConnectionUsageResponse.MembershipInfo(
                planCode,
                status,
                isPremium
        );

        return new ConnectionUsageResponse(freeLimit, (int) used, remaining, membership);
    }

    @Transactional
    public synchronized ConnectionResponse sendConnectionRequest(Long currentUserId, SendConnectionRequest request) {
        if (currentUserId == null) {
            throw new BadRequestException("Authentication required to send connection requests.");
        }

        Long targetUserId = request != null ? request.getEffectiveTargetUserId() : null;
        if (targetUserId == null) {
            throw new BadRequestException("Target member ID is required to connect.");
        }
        if (currentUserId.equals(targetUserId)) {
            throw new BadRequestException("You cannot send a connection request to your own profile.");
        }

        User currentUser = userRepository.findById(currentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Member account not found"));
        User targetUser = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Target member profile not found"));

        if (blockRepository.isBlocked(currentUserId, targetUserId)) {
            throw new BadRequestException("Interaction is unavailable with this profile.");
        }

        // Prevent duplicate connection requests
        if (connectionRequestRepository.existsBySenderIdAndReceiverId(currentUserId, targetUserId)) {
            throw new ConflictException("You have already sent a connection request to this member.");
        }

        // Enforce 5 free connection limit for non-premium accounts
        boolean isAdmin = currentUser.getRoles().stream()
                .anyMatch(r -> "ROLE_ADMIN".equals(r.getName()) || "ROLE_SUPER_ADMIN".equals(r.getName()));

        Optional<Subscription> activeSub = subscriptionRepository.findActiveSubscription(currentUserId, LocalDateTime.now());
        boolean isPremium = isAdmin || (activeSub.isPresent() &&
                activeSub.get().getPlan() != null &&
                !"FREE".equalsIgnoreCase(activeSub.get().getPlan().getCode()));

        if (!isPremium) {
            long used = connectionRequestRepository.countBySenderId(currentUserId);
            if (used >= 5) {
                throw new ForbiddenException("You've used all 5 free connections. Upgrade to Premium to continue connecting.");
            }
        }

        // Record connection request persistently
        String note = request.getNote();
        ConnectionRequest connReq = new ConnectionRequest(currentUser, targetUser, note, !isPremium);
        ConnectionRequest savedReq = connectionRequestRepository.save(connReq);

        // Record interaction & evaluate mutual match
        InteractionService.InteractionResult interaction = interactionService.recordLikeFromConnection(currentUser, targetUser, note);

        ConnectionUsageResponse updatedUsage = getConnectionUsage(currentUserId);

        ConnectionResponse response = new ConnectionResponse();
        response.setConnectionId(savedReq.getId());
        response.setSenderId(currentUserId);
        response.setTargetUserId(targetUserId);
        response.setMatch(interaction.isMatch());
        response.setMatchDetails(interaction.getMatchDetails());
        response.setUsage(updatedUsage);

        return response;
    }
}
