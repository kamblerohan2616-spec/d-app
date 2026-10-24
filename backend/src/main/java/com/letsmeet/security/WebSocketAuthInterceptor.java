package com.letsmeet.security;

import com.letsmeet.entity.Match;
import com.letsmeet.entity.enums.UserStatus;
import com.letsmeet.repository.MatchRepository;
import com.letsmeet.repository.UserPreferenceRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

import java.security.Principal;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Component
public class WebSocketAuthInterceptor implements ChannelInterceptor {

    private static final Logger log = LoggerFactory.getLogger(WebSocketAuthInterceptor.class);

    private static final Pattern MATCH_SUBSCRIBE_PATTERN =
            Pattern.compile("^/topic/match\\.(\\d+)(?:\\..*)?$");

    private static final Pattern USER_CALL_SUBSCRIBE_PATTERN =
            Pattern.compile("^/topic/user\\.(\\d+)\\.call$");

    private static final Pattern USER_NOTIF_SUBSCRIBE_PATTERN =
            Pattern.compile("^/topic/user\\.(\\d+)\\.(?:notifications|unread-count)$");

    private static final Pattern MATCH_SEND_PATTERN =
            Pattern.compile("^/app/chat\\.(?:sendMessage|typing)/(\\d+)(?:/.*)?$");

    private final JwtService jwtService;
    private final CustomUserDetailsService userDetailsService;
    private final MatchRepository matchRepository;
    private final com.letsmeet.repository.BlockRepository blockRepository;
    private final UserPreferenceRepository preferenceRepository;

    public WebSocketAuthInterceptor(JwtService jwtService,
                                    CustomUserDetailsService userDetailsService,
                                    MatchRepository matchRepository,
                                    com.letsmeet.repository.BlockRepository blockRepository,
                                    UserPreferenceRepository preferenceRepository) {
        this.jwtService = jwtService;
        this.userDetailsService = userDetailsService;
        this.matchRepository = matchRepository;
        this.blockRepository = blockRepository;
        this.preferenceRepository = preferenceRepository;
    }

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
        if (accessor == null) {
            return message;
        }

        if (StompCommand.CONNECT.equals(accessor.getCommand())) {
            String authHeader = accessor.getFirstNativeHeader("Authorization");
            if (authHeader == null || authHeader.isBlank()) {
                authHeader = accessor.getFirstNativeHeader("token");
            }

            if (authHeader == null || authHeader.isBlank()) {
                log.warn("STOMP CONNECT rejected: Missing Authorization header");
                throw new AccessDeniedException("Authentication token required for WebSocket connection");
            }

            String token = authHeader.startsWith("Bearer ") ? authHeader.substring(7).trim() : authHeader.trim();

            if (!jwtService.isTokenValid(token)) {
                log.warn("STOMP CONNECT rejected: Invalid or expired JWT");
                throw new AccessDeniedException("Invalid or expired authentication token");
            }

            try {
                String email = jwtService.extractUsername(token);
                UserDetails userDetails = userDetailsService.loadUserByUsername(email);

                if (userDetails instanceof CustomUserDetails customUser) {
                    if (customUser.getStatus() != UserStatus.ACTIVE) {
                        log.warn("STOMP CONNECT rejected: User {} is not active (status: {})", email, customUser.getStatus());
                        throw new AccessDeniedException("Account is not permitted to connect: " + customUser.getStatus());
                    }
                }

                UsernamePasswordAuthenticationToken authentication =
                        new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
                if (accessor.isMutable()) {
                    accessor.setUser(authentication);
                } else {
                    StompHeaderAccessor mutableAccessor = StompHeaderAccessor.create(accessor.getCommand());
                    mutableAccessor.copyHeaders(accessor.toMap());
                    mutableAccessor.setUser(authentication);
                    message = org.springframework.messaging.support.MessageBuilder.createMessage(message.getPayload(), mutableAccessor.getMessageHeaders());
                }
                log.info("STOMP user authenticated successfully: {}", email);
            } catch (AccessDeniedException ade) {
                throw ade;
            } catch (Exception e) {
                log.error("STOMP CONNECT authentication failed: {}", e.getMessage());
                throw new AccessDeniedException("Authentication failed: " + e.getMessage());
            }
        } else if (StompCommand.SEND.equals(accessor.getCommand()) || StompCommand.SUBSCRIBE.equals(accessor.getCommand())) {
            Principal user = accessor.getUser();
            if (user == null) {
                log.warn("STOMP frame rejected: No authenticated principal for command {}", accessor.getCommand());
                throw new AccessDeniedException("Authentication required for STOMP interaction");
            }

            Long userId = extractUserId(user);
            if (userId == null) {
                log.warn("STOMP frame rejected: Unable to resolve user ID for command {}", accessor.getCommand());
                throw new AccessDeniedException("Unable to resolve authenticated user identity");
            }

            String destination = accessor.getDestination();
            if (destination != null) {
                validateDestinationMembership(accessor.getCommand(), destination, userId);
            }
        }

        return message;
    }

    private void validateDestinationMembership(StompCommand command, String destination, Long userId) {
        Long matchId = null;

        if (StompCommand.SUBSCRIBE.equals(command)) {
            Matcher userCallMatcher = USER_CALL_SUBSCRIBE_PATTERN.matcher(destination);
            if (userCallMatcher.matches()) {
                Long targetUserId = Long.parseLong(userCallMatcher.group(1));
                if (!targetUserId.equals(userId)) {
                    log.warn("STOMP SUBSCRIBE unauthorized attempt by user ID {} for user channel {}", userId, targetUserId);
                    throw new AccessDeniedException("Unauthorized: You can only subscribe to your own call notifications.");
                }
                return;
            }

            Matcher userNotifMatcher = USER_NOTIF_SUBSCRIBE_PATTERN.matcher(destination);
            if (userNotifMatcher.matches()) {
                Long targetUserId = Long.parseLong(userNotifMatcher.group(1));
                if (!targetUserId.equals(userId)) {
                    log.warn("STOMP SUBSCRIBE unauthorized attempt by user ID {} for notification channel {}", userId, targetUserId);
                    throw new AccessDeniedException("Unauthorized: You can only subscribe to your own notifications.");
                }
                return;
            }

            Matcher matcher = MATCH_SUBSCRIBE_PATTERN.matcher(destination);
            if (matcher.matches()) {
                matchId = Long.parseLong(matcher.group(1));
            }
        } else if (StompCommand.SEND.equals(command)) {
            Matcher matcher = MATCH_SEND_PATTERN.matcher(destination);
            if (matcher.matches()) {
                matchId = Long.parseLong(matcher.group(1));
            }
        }

        if (matchId != null) {
            final Long finalMatchId = matchId;
            Match match = matchRepository.findById(finalMatchId)
                    .orElseThrow(() -> new AccessDeniedException("Conversation not found for match " + finalMatchId));

            if (!match.isActive()) {
                log.warn("STOMP {} rejected for match {}: Match is inactive", command, finalMatchId);
                throw new AccessDeniedException("Match " + finalMatchId + " is no longer active");
            }

            if (!match.getUser1().getId().equals(userId) && !match.getUser2().getId().equals(userId)) {
                log.warn("STOMP {} unauthorized attempt by user ID {} for match {}", command, userId, finalMatchId);
                throw new AccessDeniedException("Unauthorized: You do not belong to match " + finalMatchId);
            }

            if (blockRepository != null && (blockRepository.isBlocked(match.getUser1().getId(), match.getUser2().getId()) ||
                    blockRepository.isBlocked(match.getUser2().getId(), match.getUser1().getId()))) {
                log.warn("STOMP {} rejected for match {}: Communication is blocked between participants", command, finalMatchId);
                throw new AccessDeniedException("Communication is blocked with this user.");
            }

            if (StompCommand.SEND.equals(command) && destination.startsWith("/app/chat.typing/")) {
                Long recipientId = match.getUser1().getId().equals(userId) ? match.getUser2().getId() : match.getUser1().getId();
                boolean typingEnabled = preferenceRepository.findByUserId(recipientId)
                        .map(p -> !Boolean.FALSE.equals(p.getTypingIndicatorsEnabled()))
                        .orElse(true);
                if (!typingEnabled) {
                    throw new AccessDeniedException("Typing indicators are disabled by this member.");
                }
            }
        }
    }

    private Long extractUserId(Principal principal) {
        if (principal instanceof UsernamePasswordAuthenticationToken auth) {
            if (auth.getPrincipal() instanceof CustomUserDetails userDetails) {
                return userDetails.getId();
            }
        }
        if (principal != null && principal.getName() != null) {
            try {
                UserDetails details = userDetailsService.loadUserByUsername(principal.getName());
                if (details instanceof CustomUserDetails cud) {
                    return cud.getId();
                }
            } catch (Exception ignored) {}
        }
        return null;
    }
}
