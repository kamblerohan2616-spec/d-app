package com.amoria.websocket;

import com.amoria.dto.request.SendMessageRequest;
import com.amoria.dto.response.MessageResponse;
import com.amoria.exception.UnauthorizedException;
import com.amoria.security.CustomUserDetails;
import com.amoria.service.ChatService;
import jakarta.validation.Valid;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Controller;

import java.security.Principal;
import java.util.Map;

@Controller
public class ChatWebSocketController {

    private final ChatService chatService;

    public ChatWebSocketController(ChatService chatService) {
        this.chatService = chatService;
    }

    @MessageMapping("/chat.sendMessage/{matchId}")
    @SendTo("/topic/match.{matchId}")
    public MessageResponse sendMessage(
            @DestinationVariable Long matchId,
            @Valid @Payload SendMessageRequest request,
            Principal principal,
            SimpMessageHeaderAccessor headerAccessor
    ) {
        Long senderId = extractAuthenticatedUserId(principal, headerAccessor);
        return chatService.sendMessage(senderId, matchId, request);
    }

    @MessageMapping("/chat.typing/{matchId}")
    @SendTo("/topic/match.{matchId}.typing")
    public Map<String, Object> handleTyping(
            @DestinationVariable Long matchId,
            @Payload Map<String, Object> typingPayload,
            Principal principal,
            SimpMessageHeaderAccessor headerAccessor
    ) {
        Long senderId = extractAuthenticatedUserId(principal, headerAccessor);
        typingPayload.put("senderId", senderId);
        return typingPayload;
    }

    private Long extractAuthenticatedUserId(Principal principal, SimpMessageHeaderAccessor headerAccessor) {
        Principal authPrincipal = principal;
        if (authPrincipal == null && headerAccessor != null) {
            authPrincipal = headerAccessor.getUser();
        }

        if (authPrincipal instanceof UsernamePasswordAuthenticationToken auth) {
            if (auth.getPrincipal() instanceof CustomUserDetails userDetails) {
                return userDetails.getId();
            }
        }

        throw new UnauthorizedException("WebSocket message rejected: You must be authenticated to send messages.");
    }
}
