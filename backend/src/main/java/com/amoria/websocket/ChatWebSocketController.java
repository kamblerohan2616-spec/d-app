package com.amoria.websocket;

import com.amoria.dto.request.SendMessageRequest;
import com.amoria.dto.response.MessageResponse;
import com.amoria.service.ChatService;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.stereotype.Controller;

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
            @Payload SendMessageRequest request,
            SimpMessageHeaderAccessor headerAccessor
    ) {
        // For STOMP requests, sender id can be passed in request or user principal
        Long senderId = request.getSenderId();
        if (senderId == null) {
            senderId = 1L; // fallback
        }
        return chatService.sendMessage(senderId, matchId, request);
    }

    @MessageMapping("/chat.typing/{matchId}")
    @SendTo("/topic/match.{matchId}.typing")
    public Map<String, Object> handleTyping(
            @DestinationVariable Long matchId,
            @Payload Map<String, Object> typingPayload
    ) {
        return typingPayload;
    }
}
