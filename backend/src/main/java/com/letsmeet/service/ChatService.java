package com.letsmeet.service;

import com.letsmeet.dto.request.SendMessageRequest;
import com.letsmeet.dto.response.MessageResponse;
import com.letsmeet.entity.Match;
import com.letsmeet.entity.Message;
import com.letsmeet.entity.Notification;
import com.letsmeet.entity.User;
import com.letsmeet.entity.enums.MessageType;
import com.letsmeet.exception.ForbiddenException;
import com.letsmeet.exception.ResourceNotFoundException;
import com.letsmeet.repository.BlockRepository;
import com.letsmeet.repository.MatchRepository;
import com.letsmeet.repository.MessageRepository;
import com.letsmeet.repository.NotificationRepository;
import com.letsmeet.repository.UserRepository;
import com.letsmeet.repository.UserPreferenceRepository;
import com.letsmeet.entity.UserPreference;
import com.letsmeet.entity.enums.MessagePermission;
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
    private final UserPreferenceRepository preferenceRepository;
    private final MembershipEntitlementService entitlementService;

    public ChatService(MatchRepository matchRepository,
                       MessageRepository messageRepository,
                       UserRepository userRepository,
                       BlockRepository blockRepository,
                       NotificationRepository notificationRepository,
                       UserPreferenceRepository preferenceRepository,
                       MembershipEntitlementService entitlementService) {
        this.matchRepository = matchRepository;
        this.messageRepository = messageRepository;
        this.userRepository = userRepository;
        this.blockRepository = blockRepository;
        this.notificationRepository = notificationRepository;
        this.preferenceRepository = preferenceRepository;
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
            throw new com.letsmeet.exception.BadRequestException("Message content cannot be blank.");
        }
        if (request.getContent().length() > 2000) {
            throw new com.letsmeet.exception.BadRequestException("Message content exceeds 2000 characters limit.");
        }

        Match match = verifyMatchAccess(senderId, matchId);

        User otherUser = match.getUser1().getId().equals(senderId) ? match.getUser2() : match.getUser1();

        if (blockRepository.isBlocked(senderId, otherUser.getId()) || blockRepository.isBlocked(otherUser.getId(), senderId)) {
            throw new ForbiddenException("Communication is blocked with this user.");
        }

        UserPreference otherPreference = preferenceRepository.findByUserId(otherUser.getId()).orElse(null);
        MessagePermission permission = otherPreference != null ? otherPreference.getMessagePermission() : MessagePermission.EVERYONE;
        if (permission == MessagePermission.VERIFIED_MEMBERS && !userRepository.findById(senderId).map(User::isVerified).orElse(false)) {
            throw new ForbiddenException("This member only accepts messages from verified members.");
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

    public MessageResponse mapToMessageResponse(Message msg, Long currentUserId) {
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
        User recipient = msg.getSender().getId().equals(msg.getMatch().getUser1().getId())
                ? msg.getMatch().getUser2() : msg.getMatch().getUser1();
        UserPreference recipientPreference = preferenceRepository.findByUserId(recipient.getId()).orElse(null);
        boolean recipientAllowsReadReceipts = recipientPreference == null || !Boolean.FALSE.equals(recipientPreference.getReadReceiptsEnabled());
        boolean canSeeReadStatus = !isMe || (entitlementService != null && entitlementService.hasReadReceipts(currentUserId));
        res.setRead(canSeeReadStatus && recipientAllowsReadReceipts ? msg.isRead() : false);
        res.setTimestamp(msg.getCreatedAt());

        DateTimeFormatter timeFormatter = DateTimeFormatter.ofPattern("hh:mm a");
        res.setTime(msg.getCreatedAt() != null ? msg.getCreatedAt().format(timeFormatter) : "");
        return res;
    }
}
