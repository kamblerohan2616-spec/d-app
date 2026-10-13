package com.letsmeet.websocket;

import com.letsmeet.dto.request.SendMessageRequest;
import com.letsmeet.dto.response.MessageResponse;
import com.letsmeet.exception.UnauthorizedException;
import com.letsmeet.security.CustomUserDetails;
import com.letsmeet.service.ChatService;
import jakarta.validation.Valid;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Controller;

import java.security.Principal;
import java.util.Map;

@Controller
public class ChatWebSocketController {

    private final ChatService chatService;
    private final SimpMessagingTemplate messagingTemplate;

    public ChatWebSocketController(ChatService chatService, SimpMessagingTemplate messagingTemplate) {
        this.chatService = chatService;
        this.messagingTemplate = messagingTemplate;
    }

    @MessageMapping("/chat.sendMessage/{matchId}")
    public MessageResponse sendMessage(
            @DestinationVariable Long matchId,
            @Valid @Payload SendMessageRequest request,
            Principal principal,
            SimpMessageHeaderAccessor headerAccessor
    ) {
        Long senderId = extractAuthenticatedUserId(principal, headerAccessor);
        MessageResponse response = chatService.sendMessage(senderId, matchId, request);
        messagingTemplate.convertAndSend("/topic/match." + matchId, response);
        return response;
    }

    @MessageMapping("/chat.typing/{matchId}")
    public Map<String, Object> handleTyping(
            @DestinationVariable Long matchId,
            @Payload Map<String, Object> typingPayload,
            Principal principal,
            SimpMessageHeaderAccessor headerAccessor
    ) {
        Long senderId = extractAuthenticatedUserId(principal, headerAccessor);
        chatService.verifyMatchAccess(senderId, matchId);
        typingPayload.put("senderId", senderId);
        messagingTemplate.convertAndSend("/topic/match." + matchId + ".typing", typingPayload);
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
