package com.letsmeet.controller;

import com.letsmeet.dto.request.SendMessageRequest;
import com.letsmeet.dto.response.ApiResponse;
import com.letsmeet.dto.response.MessageResponse;
import com.letsmeet.security.CustomUserDetails;
import com.letsmeet.service.ChatService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/chats")
@Tag(name = "Chat", description = "Real-time conversation between matched members")
public class ChatController {

    private final ChatService chatService;
    private final SimpMessagingTemplate messagingTemplate;

    public ChatController(ChatService chatService, SimpMessagingTemplate messagingTemplate) {
        this.chatService = chatService;
        this.messagingTemplate = messagingTemplate;
    }

    @GetMapping("/{matchId}/messages")
    @Operation(summary = "Get paginated conversation messages for a verified match")
    public ResponseEntity<ApiResponse<List<MessageResponse>>> getMessages(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long matchId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size
    ) {
        int clampedPage = Math.max(page, 0);
        int clampedSize = Math.min(Math.max(size, 1), 100);
        List<MessageResponse> messages = chatService.getMessages(userDetails.getId(), matchId, clampedPage, clampedSize);
        return ResponseEntity.ok(ApiResponse.success(messages));
    }

    @PostMapping("/{matchId}/messages")
    @Operation(summary = "Send message inside a verified match conversation")
    public ResponseEntity<ApiResponse<MessageResponse>> sendMessage(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long matchId,
            @Valid @RequestBody SendMessageRequest request
    ) {
        MessageResponse sent = chatService.sendMessage(userDetails.getId(), matchId, request);

        // Broadcast real-time to WebSocket subscribers
        try {
            messagingTemplate.convertAndSend("/topic/match." + matchId, sent);
        } catch (Exception ignored) {}

        return ResponseEntity.ok(ApiResponse.success("Message sent", sent));
    }

    @PutMapping("/{matchId}/read")
    @Operation(summary = "Mark unread messages in conversation as read")
    public ResponseEntity<ApiResponse<Void>> markAsRead(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long matchId
    ) {
        chatService.markMessagesAsRead(userDetails.getId(), matchId);
        return ResponseEntity.ok(ApiResponse.success("Messages marked as read"));
    }
}
