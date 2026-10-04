package com.amoria.security;

import com.amoria.entity.enums.UserStatus;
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
import java.util.List;

@Component
public class WebSocketAuthInterceptor implements ChannelInterceptor {

    private static final Logger log = LoggerFactory.getLogger(WebSocketAuthInterceptor.class);

    private final JwtService jwtService;
    private final CustomUserDetailsService userDetailsService;

    public WebSocketAuthInterceptor(JwtService jwtService, CustomUserDetailsService userDetailsService) {
        this.jwtService = jwtService;
        this.userDetailsService = userDetailsService;
    }

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);

        if (accessor != null && StompCommand.CONNECT.equals(accessor.getCommand())) {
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
            } catch (Exception e) {
                log.error("STOMP CONNECT authentication failed: {}", e.getMessage());
                throw new AccessDeniedException("Authentication failed: " + e.getMessage());
            }
        } else if (accessor != null && (StompCommand.SEND.equals(accessor.getCommand()) || StompCommand.SUBSCRIBE.equals(accessor.getCommand()))) {
            Principal user = accessor.getUser();
            if (user == null) {
                log.warn("STOMP frame rejected: No authenticated principal for command {}", accessor.getCommand());
                throw new AccessDeniedException("Authentication required for STOMP interaction");
            }
        }

        return message;
    }
}
