package com.letsmeet.service;

import com.letsmeet.dto.response.MatchResponse;
import com.letsmeet.entity.Like;
import com.letsmeet.entity.Match;
import com.letsmeet.entity.Notification;
import com.letsmeet.entity.User;
import com.letsmeet.entity.UserProfile;
import com.letsmeet.entity.enums.ActionType;
import com.letsmeet.exception.BadRequestException;
import com.letsmeet.exception.ConflictException;
import com.letsmeet.exception.ResourceNotFoundException;
import com.letsmeet.repository.BlockRepository;
import com.letsmeet.repository.LikeRepository;
import com.letsmeet.repository.MatchRepository;
import com.letsmeet.repository.NotificationRepository;
import com.letsmeet.repository.UserProfileRepository;
import com.letsmeet.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.letsmeet.entity.ConnectionRequest;
import com.letsmeet.entity.Subscription;
import com.letsmeet.exception.ForbiddenException;
import com.letsmeet.repository.ConnectionRequestRepository;
import com.letsmeet.repository.SubscriptionRepository;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class InteractionService {

    private final UserRepository userRepository;
    private final UserProfileRepository profileRepository;
    private final LikeRepository likeRepository;
    private final MatchRepository matchRepository;
    private final BlockRepository blockRepository;
    private final NotificationRepository notificationRepository;
    private final CompatibilityService compatibilityService;
    private final MembershipEntitlementService entitlementService;
    private final ConnectionRequestRepository connectionRequestRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final NotificationService notificationService;

    @org.springframework.beans.factory.annotation.Autowired
    public InteractionService(UserRepository userRepository,
                              UserProfileRepository profileRepository,
                              LikeRepository likeRepository,
                              MatchRepository matchRepository,
                              BlockRepository blockRepository,
                              NotificationRepository notificationRepository,
                              CompatibilityService compatibilityService,
                              MembershipEntitlementService entitlementService,
                              @org.springframework.beans.factory.annotation.Autowired(required = false) ConnectionRequestRepository connectionRequestRepository,
                              @org.springframework.beans.factory.annotation.Autowired(required = false) SubscriptionRepository subscriptionRepository,
                              @org.springframework.beans.factory.annotation.Autowired(required = false) NotificationService notificationService) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.likeRepository = likeRepository;
        this.matchRepository = matchRepository;
        this.blockRepository = blockRepository;
        this.notificationRepository = notificationRepository;
        this.compatibilityService = compatibilityService;
        this.entitlementService = entitlementService;
        this.connectionRequestRepository = connectionRequestRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.notificationService = notificationService;
    }

    public InteractionService(UserRepository userRepository,
                              UserProfileRepository profileRepository,
                              LikeRepository likeRepository,
                              MatchRepository matchRepository,
                              BlockRepository blockRepository,
                              NotificationRepository notificationRepository,
                              CompatibilityService compatibilityService,
                              MembershipEntitlementService entitlementService,
                              ConnectionRequestRepository connectionRequestRepository,
                              SubscriptionRepository subscriptionRepository) {
        this(userRepository, profileRepository, likeRepository, matchRepository, blockRepository, notificationRepository, compatibilityService, entitlementService, connectionRequestRepository, subscriptionRepository, null);
    }

    public InteractionService(UserRepository userRepository,
                              UserProfileRepository profileRepository,
                              LikeRepository likeRepository,
                              MatchRepository matchRepository,
                              BlockRepository blockRepository,
                              NotificationRepository notificationRepository,
                              CompatibilityService compatibilityService,
                              MembershipEntitlementService entitlementService) {
        this(userRepository, profileRepository, likeRepository, matchRepository, blockRepository, notificationRepository, compatibilityService, entitlementService, null, null, null);
    }

    public static class InteractionResult {
        private final boolean match;
        private final MatchResponse matchDetails;

        public InteractionResult(boolean match, MatchResponse matchDetails) {
            this.match = match;
            this.matchDetails = matchDetails;
        }

        public boolean isMatch() { return match; }
        public MatchResponse getMatchDetails() { return matchDetails; }
    }

    @Transactional
    public InteractionResult likeUser(Long currentUserId, Long targetUserId, String note) {
        if (currentUserId.equals(targetUserId)) {
            throw new BadRequestException("You cannot like your own profile.");
        }

        User currentUser = userRepository.findById(currentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        User targetUser = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Target profile not found"));

        if (blockRepository.isBlocked(currentUserId, targetUserId)) {
            throw new BadRequestException("Interaction is unavailable with this profile.");
        }

        // Check if user has active premium subscription
        Optional<Subscription> activeSub = subscriptionRepository.findActiveSubscription(currentUserId, LocalDateTime.now());
        boolean isPremium = activeSub.isPresent() &&
                activeSub.get().getPlan() != null &&
                !"FREE".equalsIgnoreCase(activeSub.get().getPlan().getCode());

        // Check if duplicate connection request
        boolean alreadyConnected = connectionRequestRepository.existsBySenderIdAndReceiverId(currentUserId, targetUserId);
        if (!alreadyConnected) {
            if (!isPremium) {
                long used = connectionRequestRepository.countBySenderId(currentUserId);
                if (used >= 5) {
                    throw new ForbiddenException("You've used all 5 free connections. Upgrade to Premium to continue connecting.");
                }
            }
            // Record connection request
            connectionRequestRepository.save(new ConnectionRequest(currentUser, targetUser, note, !isPremium));
        }

        // Server-side daily like entitlement enforcement
        entitlementService.checkAndConsumeDailyLike(currentUserId, targetUserId);

        return recordLikeFromConnection(currentUser, targetUser, note);
    }

    @Transactional
    public InteractionResult recordLikeFromConnection(User currentUser, User targetUser, String note) {
        Long currentUserId = currentUser.getId();
        Long targetUserId = targetUser.getId();

        Optional<Like> existingLike = likeRepository.findByUserIdAndTargetUserId(currentUserId, targetUserId);
        if (existingLike.isPresent()) {
            if (existingLike.get().getAction() == ActionType.LIKE) {
                Optional<Match> existingMatch = matchRepository.findBetweenUsers(currentUserId, targetUserId);
                return new InteractionResult(existingMatch.isPresent(), existingMatch.map(m -> mapToMatchResponse(m, currentUserId)).orElse(null));
            } else {
                existingLike.get().setAction(ActionType.LIKE);
                if (note != null && !note.isBlank()) {
                    existingLike.get().setSpecialNote(note);
                }
                likeRepository.save(existingLike.get());
            }
        } else {
            Like like = new Like(currentUser, targetUser, ActionType.LIKE);
            if (note != null && !note.isBlank()) {
                like.setSpecialNote(note);
            }
            likeRepository.save(like);
        }

        // Check if target user has liked current user
        boolean targetLikesCurrent = likeRepository.existsLikeBetween(targetUserId, currentUserId, ActionType.LIKE);

        if (targetLikesCurrent) {
            // Mutual match!
            User user1 = currentUserId < targetUserId ? currentUser : targetUser;
            User user2 = currentUserId < targetUserId ? targetUser : currentUser;

            Optional<Match> existingMatch = matchRepository.findBetweenUsers(currentUserId, targetUserId);
            Match match;
            if (existingMatch.isPresent()) {
                match = existingMatch.get();
                match.setActive(true);
            } else {
                UserProfile profileA = profileRepository.findByUserId(currentUserId).orElse(null);
                UserProfile profileB = profileRepository.findByUserId(targetUserId).orElse(null);
                int score = compatibilityService.calculateCompatibility(profileA, profileB).getScore();

                match = new Match(user1, user2, score);
            }
            Match savedMatch = matchRepository.save(match);

            // Notify both users of mutual match
            createNotification(targetUser, "MATCH", "It's a Mutual Match!",
                    currentUser.getFullName() + " also expressed intentional interest in you.", "/messages/" + savedMatch.getId());
            createNotification(currentUser, "MATCH", "It's a Mutual Match!",
                    "You and " + targetUser.getFullName() + " are now connected!", "/messages/" + savedMatch.getId());

            return new InteractionResult(true, mapToMatchResponse(savedMatch, currentUserId));
        } else {
            // Unilateral connection request / interest - notify target user with sender name and note
            String senderName = currentUser.getFullName() != null && !currentUser.getFullName().isBlank()
                    ? currentUser.getFullName() : "A member";
            boolean hasNote = note != null && !note.trim().isEmpty();
            String notifType = hasNote ? "SPECIAL_INTEREST" : "CONNECTION_REQUEST";
            String title = hasNote ? "New Connection Request with Note" : "New Connection Request";
            String preview = hasNote && note.trim().length() > 60
                    ? note.trim().substring(0, 57) + "..."
                    : (hasNote ? note.trim() : "");
            String message = hasNote
                    ? senderName + " sent you a connection request: \"" + preview + "\""
                    : senderName + " sent you a connection request. View their profile to connect!";
            String link = "/profile/" + currentUserId;

            createNotification(targetUser, notifType, title, message, link);
            return new InteractionResult(false, null);
        }
    }

    @Transactional
    public void passUser(Long currentUserId, Long targetUserId) {
        if (currentUserId.equals(targetUserId)) {
            throw new BadRequestException("Invalid operation.");
        }

        if (blockRepository.isBlocked(currentUserId, targetUserId)) {
            throw new BadRequestException("Interaction is unavailable with this profile.");
        }

        User currentUser = userRepository.findById(currentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        User targetUser = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Target user not found"));

        Optional<Like> existing = likeRepository.findByUserIdAndTargetUserId(currentUserId, targetUserId);
        if (existing.isPresent()) {
            existing.get().setAction(ActionType.PASS);
            likeRepository.save(existing.get());
        } else {
            Like pass = new Like(currentUser, targetUser, ActionType.PASS);
            likeRepository.save(pass);
        }
    }

    @Transactional
    public void unlikeUser(Long currentUserId, Long targetUserId) {
        likeRepository.deleteByUserIdAndTargetUserId(currentUserId, targetUserId);
    }

    private void createNotification(User recipient, String type, String title, String message, String link) {
        if (notificationService != null) {
            notificationService.sendNotification(recipient, type, title, message, link);
        } else if (notificationRepository != null) {
            Notification notification = new Notification(recipient, type, title, message, link);
            notificationRepository.save(notification);
        }
    }

    private MatchResponse mapToMatchResponse(Match match, Long currentUserId) {
        User otherUser = match.getUser1().getId().equals(currentUserId) ? match.getUser2() : match.getUser1();
        UserProfile otherProfile = profileRepository.findByUserId(otherUser.getId()).orElse(null);

        MatchResponse res = new MatchResponse();
        res.setMatchId(match.getId());
        res.setUserId(otherUser.getId());
        res.setName(otherUser.getFullName());
        res.setPhotoUrl(otherProfile != null ? otherProfile.getPrimaryPhotoUrl() : null);
        res.setProfession(otherProfile != null ? otherProfile.getOccupation() : null);
        res.setAge(otherProfile != null && otherProfile.getAge() > 0 ? otherProfile.getAge() : 28);
        res.setVerified(otherUser.isVerified());
        res.setCompatibilityScore(match.getCompatibilityScore());
        res.setCompatibilityTier(match.getCompatibilityScore() >= 90 ? "Exceptional Alignment" : match.getCompatibilityScore() >= 80 ? "Strong Affinity" : "Compatible Foundation");
        res.setMatchedAt(match.getCreatedAt() != null ? match.getCreatedAt().toString() : null);
        return res;
    }
}
