package com.amoria.service;

import com.amoria.dto.request.SendMessageRequest;
import com.amoria.dto.response.MessageResponse;
import com.amoria.entity.Match;
import com.amoria.entity.Message;
import com.amoria.entity.Notification;
import com.amoria.entity.User;
import com.amoria.entity.enums.MessageType;
import com.amoria.exception.ForbiddenException;
import com.amoria.exception.ResourceNotFoundException;
import com.amoria.repository.BlockRepository;
import com.amoria.repository.MatchRepository;
import com.amoria.repository.MessageRepository;
import com.amoria.repository.NotificationRepository;
import com.amoria.repository.UserRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Service
public class ChatService {

    private final MatchRepository matchRepository;
    private final MessageRepository messageRepository;
    private final UserRepository userRepository;
    private final BlockRepository blockRepository;
    private final NotificationRepository notificationRepository;
    private final MembershipEntitlementService entitlementService;

    public ChatService(MatchRepository matchRepository,
                       MessageRepository messageRepository,
                       UserRepository userRepository,
                       BlockRepository blockRepository,
                       NotificationRepository notificationRepository,
                       MembershipEntitlementService entitlementService) {
        this.matchRepository = matchRepository;
        this.messageRepository = messageRepository;
        this.userRepository = userRepository;
        this.blockRepository = blockRepository;
        this.notificationRepository = notificationRepository;
        this.entitlementService = entitlementService;
    }

    @Transactional(readOnly = true)
    public List<MessageResponse> getMessages(Long currentUserId, Long matchId, int page, int size) {
        Match match = verifyMatchAccess(currentUserId, matchId);

        List<Message> messages = messageRepository.findMessagesByMatchId(matchId, PageRequest.of(page, size));
        List<MessageResponse> responses = new ArrayList<>();

        for (Message msg : messages) {
            responses.add(mapToMessageResponse(msg, currentUserId));
        }

        // Return chronological order for UI display
        Collections.reverse(responses);
        return responses;
    }

    @Transactional
    public MessageResponse sendMessage(Long senderId, Long matchId, SendMessageRequest request) {
        if (request == null || request.getContent() == null || request.getContent().trim().isEmpty()) {
            throw new com.amoria.exception.BadRequestException("Message content cannot be blank.");
        }
        if (request.getContent().length() > 2000) {
            throw new com.amoria.exception.BadRequestException("Message content exceeds 2000 characters limit.");
        }

        Match match = verifyMatchAccess(senderId, matchId);

        User otherUser = match.getUser1().getId().equals(senderId) ? match.getUser2() : match.getUser1();

        if (blockRepository.isBlocked(senderId, otherUser.getId())) {
            throw new ForbiddenException("Communication is blocked with this user.");
        }

        User sender = userRepository.findById(senderId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        MessageType msgType = request.getMessageType() != null ? request.getMessageType() : MessageType.TEXT;

        Message message = new Message(match, sender, request.getContent().trim(), msgType);
        if (request.getAttachmentUrl() != null) {
            message.setAttachmentUrl(request.getAttachmentUrl());
        }
        Message savedMessage = messageRepository.save(message);

        // Update match last message timestamp
        match.setLastMessageAt(LocalDateTime.now());
        matchRepository.save(match);

        // Create discrete notification for recipient
        Notification notification = new Notification(
                otherUser,
                "MESSAGE",
                "New Message from " + sender.getFullName(),
                request.getContent().length() > 60 ? request.getContent().substring(0, 57) + "..." : request.getContent(),
                "/messages/" + matchId
        );
        notificationRepository.save(notification);

        return mapToMessageResponse(savedMessage, senderId);
    }

    @Transactional
    public void markMessagesAsRead(Long currentUserId, Long matchId) {
        Match match = verifyMatchAccess(currentUserId, matchId);
        User otherUser = match.getUser1().getId().equals(currentUserId) ? match.getUser2() : match.getUser1();

        messageRepository.markMessagesAsRead(matchId, otherUser.getId());
    }

    public Match verifyMatchAccess(Long currentUserId, Long matchId) {
        Match match = matchRepository.findById(matchId)
                .orElseThrow(() -> new ResourceNotFoundException("Conversation not found"));

        if (!match.getUser1().getId().equals(currentUserId) && !match.getUser2().getId().equals(currentUserId)) {
            throw new ForbiddenException("Unauthorized to access this conversation.");
        }

        if (!match.isActive()) {
            throw new ForbiddenException("This match conversation is no longer active.");
        }

        return match;
    }

    private MessageResponse mapToMessageResponse(Message msg, Long currentUserId) {
        boolean isMe = msg.getSender().getId().equals(currentUserId);

        MessageResponse res = new MessageResponse();
        res.setId(msg.getId());
        res.setMatchId(msg.getMatch().getId());
        res.setSenderId(msg.getSender().getId());
        res.setSenderName(msg.getSender().getFullName());
        res.setMe(isMe);
        res.setContent(msg.getContent());
        res.setMessageType(msg.getMessageType());
        res.setAttachmentUrl(msg.getAttachmentUrl());

        // Read receipt entitlement: sender can only see read status if their plan includes read receipts
        boolean canSeeReadStatus = !isMe || (entitlementService != null && entitlementService.hasReadReceipts(currentUserId));
        res.setRead(canSeeReadStatus ? msg.isRead() : false);
        res.setTimestamp(msg.getCreatedAt());

        DateTimeFormatter timeFormatter = DateTimeFormatter.ofPattern("hh:mm a");
        res.setTime(msg.getCreatedAt() != null ? msg.getCreatedAt().format(timeFormatter) : "");
        return res;
    }
}
