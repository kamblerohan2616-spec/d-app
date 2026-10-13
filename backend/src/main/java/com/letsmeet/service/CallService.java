package com.letsmeet.service;

import com.letsmeet.dto.request.CallSignalingRequest;
import com.letsmeet.dto.request.InitiateCallRequest;
import com.letsmeet.dto.response.CallSessionResponse;
import com.letsmeet.dto.response.CallSignalingEvent;
import com.letsmeet.dto.response.IceServerConfigResponse;
import com.letsmeet.entity.CallSession;
import com.letsmeet.entity.Match;
import com.letsmeet.entity.Message;
import com.letsmeet.entity.User;
import com.letsmeet.entity.UserPhoto;
import com.letsmeet.entity.UserPreference;
import com.letsmeet.entity.UserProfile;
import com.letsmeet.entity.enums.CallStatus;
import com.letsmeet.entity.enums.CallType;
import com.letsmeet.entity.enums.MessagePermission;
import com.letsmeet.entity.enums.MessageType;
import com.letsmeet.entity.enums.UserStatus;
import com.letsmeet.exception.BadRequestException;
import com.letsmeet.exception.ConflictException;
import com.letsmeet.exception.ForbiddenException;
import com.letsmeet.exception.ResourceNotFoundException;
import com.letsmeet.repository.BlockRepository;
import com.letsmeet.repository.CallSessionRepository;
import com.letsmeet.repository.MatchRepository;
import com.letsmeet.repository.MessageRepository;
import com.letsmeet.repository.UserPhotoRepository;
import com.letsmeet.repository.UserPreferenceRepository;
import com.letsmeet.repository.UserProfileRepository;
import com.letsmeet.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class CallService {

    private static final Logger log = LoggerFactory.getLogger(CallService.class);

    private final CallSessionRepository callSessionRepository;
    private final MatchRepository matchRepository;
    private final UserRepository userRepository;
    private final UserProfileRepository profileRepository;
    private final UserPhotoRepository photoRepository;
    private final BlockRepository blockRepository;
    private final UserPreferenceRepository preferenceRepository;
    private final MessageRepository messageRepository;
    private final ChatService chatService;
    private final SimpMessagingTemplate messagingTemplate;

    @Value("${webrtc.stun.url:stun:stun.l.google.com:19302,stun:stun1.l.google.com:19302}")
    private String stunUrls;

    @Value("${webrtc.turn.url:}")
    private String turnUrl;

    @Value("${webrtc.turn.username:}")
    private String turnUsername;

    @Value("${webrtc.turn.credential:}")
    private String turnCredential;

    @Value("${call.ring-timeout-seconds:45}")
    private int ringTimeoutSeconds;

    @Value("${call.max-duration-seconds:7200}")
    private int maxDurationSeconds;

    public CallService(CallSessionRepository callSessionRepository,
                       MatchRepository matchRepository,
                       UserRepository userRepository,
                       UserProfileRepository profileRepository,
                       UserPhotoRepository photoRepository,
                       BlockRepository blockRepository,
                       UserPreferenceRepository preferenceRepository,
                       MessageRepository messageRepository,
                       ChatService chatService,
                       SimpMessagingTemplate messagingTemplate) {
        this.callSessionRepository = callSessionRepository;
        this.matchRepository = matchRepository;
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.photoRepository = photoRepository;
        this.blockRepository = blockRepository;
        this.preferenceRepository = preferenceRepository;
        this.messageRepository = messageRepository;
        this.chatService = chatService;
        this.messagingTemplate = messagingTemplate;
    }

    @Transactional
    public CallSessionResponse initiateCall(Long callerId, InitiateCallRequest request) {
        if (request == null || request.getMatchId() == null || request.getCallType() == null) {
            throw new BadRequestException("Invalid call request parameters.");
        }

        // 1. Abuse protection / rate limiting: max 5 calls initiated in 60 seconds
        long recentCalls = callSessionRepository.countRecentCallsInitiated(callerId, LocalDateTime.now().minusMinutes(1));
        if (recentCalls >= 5) {
            log.warn("Call rate limit reached for caller {}", callerId);
            throw new BadRequestException("Please wait a moment before initiating another call.");
        }

        // 2. Validate match existence and active status
        Match match = matchRepository.findById(request.getMatchId())
                .orElseThrow(() -> new ResourceNotFoundException("Match conversation not found."));

        if (!match.isActive()) {
            throw new ForbiddenException("This match conversation is no longer active.");
        }

        // 3. Verify caller membership in the match
        if (!match.getUser1().getId().equals(callerId) && !match.getUser2().getId().equals(callerId)) {
            throw new ForbiddenException("You are not authorized to call in this match conversation.");
        }

        User caller = userRepository.findById(callerId)
                .orElseThrow(() -> new ResourceNotFoundException("Caller account not found."));
        if (caller.getStatus() != UserStatus.ACTIVE || caller.isDeleted()) {
            throw new ForbiddenException("Account is not permitted to initiate calls.");
        }

        User receiver = match.getOtherUser(callerId);
        if (receiver == null || receiver.getStatus() != UserStatus.ACTIVE || receiver.isDeleted()) {
            throw new BadRequestException("Recipient account is not available for calling.");
        }

        // 4. Bidirectional block check
        if (blockRepository.isBlocked(callerId, receiver.getId()) || blockRepository.isBlocked(receiver.getId(), callerId)) {
            log.warn("Call blocked between caller {} and receiver {}", callerId, receiver.getId());
            throw new ForbiddenException("Communication is blocked with this member.");
        }

        // 5. Member messaging privacy preferences
        UserPreference receiverPref = preferenceRepository.findByUserId(receiver.getId()).orElse(null);
        if (receiverPref != null && receiverPref.getMessagePermission() == MessagePermission.VERIFIED_MEMBERS) {
            if (!caller.isVerified()) {
                throw new ForbiddenException("This member only accepts calls and messages from verified profiles.");
            }
        }

        // 6. Check caller active call status
        List<CallSession> callerActive = callSessionRepository.findActiveCallsForUser(callerId);
        if (!callerActive.isEmpty()) {
            log.info("Caller {} already has an active call session {}", callerId, callerActive.get(0).getCallUuid());
            throw new ConflictException("You are already engaged in an active call session.");
        }

        // 7. Check receiver active call status (BUSY state handling)
        List<CallSession> receiverActive = callSessionRepository.findActiveCallsForUser(receiver.getId());
        if (!receiverActive.isEmpty()) {
            log.info("Receiver {} is busy in another call session", receiver.getId());
            CallSession busySession = new CallSession(
                    UUID.randomUUID().toString(),
                    match,
                    caller,
                    receiver,
                    request.getCallType()
            );
            busySession.setStatus(CallStatus.BUSY);
            busySession.setFailureReason("Recipient is currently on another call");
            busySession.setEndedAt(LocalDateTime.now());
            busySession.setDurationSeconds(0);
            CallSession savedBusy = callSessionRepository.save(busySession);
            if (savedBusy == null) {
                savedBusy = busySession;
            }

            recordCallMessage(savedBusy);

            CallSessionResponse busyResponse = mapToResponse(savedBusy, callerId);
            notifyUser(callerId, caller.getEmail(), new CallSignalingEvent(
                    busySession.getCallUuid(),
                    match.getId(),
                    receiver.getId(),
                    callerId,
                    "CALL_BUSY",
                    request.getCallType(),
                    CallStatus.BUSY,
                    "User is currently on another call",
                    busyResponse
            ));

            throw new ConflictException("User is currently on another call.");
        }

        // 8. Create new CallSession in RINGING state
        String callUuid = UUID.randomUUID().toString();
        CallSession callSession = new CallSession(callUuid, match, caller, receiver, request.getCallType());
        CallSession savedCall = callSessionRepository.save(callSession);

        log.info("Call session initiated: UUID={}, Type={}, Caller={}, Receiver={}",
                callUuid, request.getCallType(), callerId, receiver.getId());

        CallSessionResponse callerResponse = mapToResponse(savedCall, callerId);
        CallSessionResponse receiverResponse = mapToResponse(savedCall, receiver.getId());

        // Notify Receiver of Incoming Call
        notifyUser(receiver.getId(), receiver.getEmail(), new CallSignalingEvent(
                callUuid,
                match.getId(),
                callerId,
                receiver.getId(),
                "CALL_INCOMING",
                savedCall.getCallType(),
                CallStatus.RINGING,
                null,
                receiverResponse
        ));

        // Notify Caller of Ringing Confirmation
        notifyUser(callerId, caller.getEmail(), new CallSignalingEvent(
                callUuid,
                match.getId(),
                callerId,
                callerId,
                "CALL_RINGING",
                savedCall.getCallType(),
                CallStatus.RINGING,
                null,
                callerResponse
        ));

        return callerResponse;
    }

    @Transactional
    public CallSessionResponse acceptCall(Long userId, String callUuid) {
        CallSession call = getCallByUuid(callUuid);

        if (!userId.equals(call.getReceiver().getId())) {
            log.warn("Unauthorized accept attempt for call {} by user {}", callUuid, userId);
            throw new ForbiddenException("Only the call recipient can accept this call.");
        }

        // Idempotent return if already accepted/connecting/connected
        if (call.getStatus() == CallStatus.ACCEPTED || call.getStatus() == CallStatus.CONNECTING || call.getStatus() == CallStatus.CONNECTED) {
            return mapToResponse(call, userId);
        }

        if (call.getStatus() != CallStatus.RINGING) {
            throw new BadRequestException("Call is no longer active (current status: " + call.getStatus() + ").");
        }

        call.setStatus(CallStatus.ACCEPTED);
        call.setAcceptedAt(LocalDateTime.now());
        CallSession saved = callSessionRepository.save(call);

        log.info("Call {} accepted by receiver {}", callUuid, userId);

        CallSessionResponse callerResponse = mapToResponse(saved, call.getCaller().getId());
        CallSessionResponse receiverResponse = mapToResponse(saved, userId);

        CallSignalingEvent acceptEvent = new CallSignalingEvent(
                callUuid,
                call.getMatch().getId(),
                userId,
                call.getCaller().getId(),
                "CALL_ACCEPTED",
                call.getCallType(),
                CallStatus.ACCEPTED,
                null,
                callerResponse
        );

        notifyUser(call.getCaller().getId(), call.getCaller().getEmail(), acceptEvent);
        notifyUser(userId, call.getReceiver().getEmail(), new CallSignalingEvent(
                callUuid,
                call.getMatch().getId(),
                userId,
                userId,
                "CALL_ACCEPTED",
                call.getCallType(),
                CallStatus.ACCEPTED,
                null,
                receiverResponse
        ));

        return receiverResponse;
    }

    @Transactional
    public CallSessionResponse rejectCall(Long userId, String callUuid, String reason) {
        CallSession call = getCallByUuid(callUuid);

        if (!call.isParticipant(userId)) {
            throw new ForbiddenException("You are not a participant in this call session.");
        }

        if (call.getStatus().isTerminal()) {
            return mapToResponse(call, userId);
        }

        call.setStatus(CallStatus.REJECTED);
        call.setEndedAt(LocalDateTime.now());
        call.setEndedBy(userRepository.getReferenceById(userId));
        call.setFailureReason(reason != null && !reason.isBlank() ? reason : "Call declined by recipient");
        CallSession saved = callSessionRepository.save(call);

        log.info("Call {} rejected by user {}", callUuid, userId);

        recordCallMessage(saved);

        Long otherUserId = call.getOtherParticipant(userId).getId();
        User otherUser = call.getOtherParticipant(userId);

        CallSignalingEvent rejectEvent = new CallSignalingEvent(
                callUuid,
                call.getMatch().getId(),
                userId,
                otherUserId,
                "CALL_REJECTED",
                call.getCallType(),
                CallStatus.REJECTED,
                reason,
                mapToResponse(saved, otherUserId)
        );

        notifyUser(otherUserId, otherUser.getEmail(), rejectEvent);
        notifyUser(userId, userRepository.findById(userId).map(User::getEmail).orElse(null), new CallSignalingEvent(
                callUuid,
                call.getMatch().getId(),
                userId,
                userId,
                "CALL_REJECTED",
                call.getCallType(),
                CallStatus.REJECTED,
                reason,
                mapToResponse(saved, userId)
        ));

        return mapToResponse(saved, userId);
    }

    @Transactional
    public CallSessionResponse cancelCall(Long userId, String callUuid) {
        CallSession call = getCallByUuid(callUuid);

        if (!userId.equals(call.getCaller().getId())) {
            throw new ForbiddenException("Only the caller can cancel an outgoing call.");
        }

        if (call.getStatus().isTerminal()) {
            return mapToResponse(call, userId);
        }

        call.setStatus(CallStatus.CANCELLED);
        call.setEndedAt(LocalDateTime.now());
        call.setEndedBy(call.getCaller());
        call.setFailureReason("Call cancelled by caller");
        CallSession saved = callSessionRepository.save(call);

        log.info("Call {} cancelled by caller {}", callUuid, userId);

        recordCallMessage(saved);

        Long receiverId = call.getReceiver().getId();
        User receiver = call.getReceiver();

        CallSignalingEvent cancelEvent = new CallSignalingEvent(
                callUuid,
                call.getMatch().getId(),
                userId,
                receiverId,
                "CALL_CANCELLED",
                call.getCallType(),
                CallStatus.CANCELLED,
                null,
                mapToResponse(saved, receiverId)
        );

        notifyUser(receiverId, receiver.getEmail(), cancelEvent);
        notifyUser(userId, call.getCaller().getEmail(), new CallSignalingEvent(
                callUuid,
                call.getMatch().getId(),
                userId,
                userId,
                "CALL_CANCELLED",
                call.getCallType(),
                CallStatus.CANCELLED,
                null,
                mapToResponse(saved, userId)
        ));

        return mapToResponse(saved, userId);
    }

    @Transactional
    public CallSessionResponse endCall(Long userId, String callUuid, String reason) {
        CallSession call = getCallByUuid(callUuid);

        if (!call.isParticipant(userId)) {
            throw new ForbiddenException("You are not a participant in this call session.");
        }

        if (call.getStatus().isTerminal()) {
            return mapToResponse(call, userId);
        }

        LocalDateTime now = LocalDateTime.now();
        int duration = 0;
        if (call.getConnectedAt() != null) {
            duration = (int) Math.max(0, Duration.between(call.getConnectedAt(), now).getSeconds());
        }

        call.setStatus(CallStatus.ENDED);
        call.setEndedAt(now);
        call.setEndedBy(userRepository.getReferenceById(userId));
        call.setDurationSeconds(duration);
        if (reason != null && !reason.isBlank()) {
            call.setFailureReason(reason);
        }
        CallSession saved = callSessionRepository.save(call);

        log.info("Call {} ended by user {}. Duration: {}s", callUuid, userId, duration);

        recordCallMessage(saved);

        Long otherUserId = call.getOtherParticipant(userId).getId();
        User otherUser = call.getOtherParticipant(userId);

        CallSignalingEvent endEvent = new CallSignalingEvent(
                callUuid,
                call.getMatch().getId(),
                userId,
                otherUserId,
                "CALL_ENDED",
                call.getCallType(),
                CallStatus.ENDED,
                reason,
                mapToResponse(saved, otherUserId)
        );

        notifyUser(otherUserId, otherUser.getEmail(), endEvent);
        notifyUser(userId, userRepository.findById(userId).map(User::getEmail).orElse(null), new CallSignalingEvent(
                callUuid,
                call.getMatch().getId(),
                userId,
                userId,
                "CALL_ENDED",
                call.getCallType(),
                CallStatus.ENDED,
                reason,
                mapToResponse(saved, userId)
        ));

        return mapToResponse(saved, userId);
    }

    @Transactional
    public void processSignalingMessage(Long senderId, CallSignalingRequest request) {
        if (request == null || request.getCallUuid() == null || request.getType() == null) {
            throw new BadRequestException("Invalid signaling message format.");
        }

        CallSession call = getCallByUuid(request.getCallUuid());

        if (!call.isParticipant(senderId)) {
            log.warn("Signaling injection rejected: User {} is not in call {}", senderId, call.getCallUuid());
            throw new ForbiddenException("Unauthorized signaling message.");
        }

        if (call.getStatus().isTerminal()) {
            log.info("Signaling dropped for terminated call {}: status={}", call.getCallUuid(), call.getStatus());
            return;
        }

        User recipient = call.getOtherParticipant(senderId);
        String type = request.getType().toUpperCase();

        switch (type) {
            case "CALL_OFFER":
            case "OFFER": {
                if (!senderId.equals(call.getCaller().getId())) {
                    throw new ForbiddenException("Only the call originator can initiate a WebRTC offer.");
                }
                if (call.getStatus() == CallStatus.ACCEPTED || call.getStatus() == CallStatus.RINGING) {
                    call.setStatus(CallStatus.CONNECTING);
                    callSessionRepository.save(call);
                }
                CallSignalingEvent event = new CallSignalingEvent(
                        call.getCallUuid(),
                        call.getMatch().getId(),
                        senderId,
                        recipient.getId(),
                        "CALL_OFFER",
                        call.getCallType(),
                        call.getStatus(),
                        request.getPayload(),
                        mapToResponse(call, recipient.getId())
                );
                notifyUser(recipient.getId(), recipient.getEmail(), event);
                break;
            }

            case "CALL_ANSWER":
            case "ANSWER": {
                if (!senderId.equals(call.getReceiver().getId())) {
                    throw new ForbiddenException("Only the call receiver can create an answer.");
                }
                CallSignalingEvent event = new CallSignalingEvent(
                        call.getCallUuid(),
                        call.getMatch().getId(),
                        senderId,
                        recipient.getId(),
                        "CALL_ANSWER",
                        call.getCallType(),
                        call.getStatus(),
                        request.getPayload(),
                        mapToResponse(call, recipient.getId())
                );
                notifyUser(recipient.getId(), recipient.getEmail(), event);
                break;
            }

            case "ICE_CANDIDATE":
            case "ICE": {
                CallSignalingEvent event = new CallSignalingEvent(
                        call.getCallUuid(),
                        call.getMatch().getId(),
                        senderId,
                        recipient.getId(),
                        "ICE_CANDIDATE",
                        call.getCallType(),
                        call.getStatus(),
                        request.getPayload(),
                        mapToResponse(call, recipient.getId())
                );
                notifyUser(recipient.getId(), recipient.getEmail(), event);
                break;
            }

            case "CONNECTED": {
                if (call.getStatus() != CallStatus.CONNECTED) {
                    call.setStatus(CallStatus.CONNECTED);
                    if (call.getConnectedAt() == null) {
                        call.setConnectedAt(LocalDateTime.now());
                    }
                    callSessionRepository.save(call);
                    log.info("Call {} media connection established successfully.", call.getCallUuid());
                }
                CallSignalingEvent event = new CallSignalingEvent(
                        call.getCallUuid(),
                        call.getMatch().getId(),
                        senderId,
                        recipient.getId(),
                        "CALL_CONNECTED",
                        call.getCallType(),
                        CallStatus.CONNECTED,
                        null,
                        mapToResponse(call, recipient.getId())
                );
                notifyUser(recipient.getId(), recipient.getEmail(), event);
                break;
            }

            case "REJECT":
                rejectCall(senderId, call.getCallUuid(), "User declined call");
                break;

            case "CANCEL":
                cancelCall(senderId, call.getCallUuid());
                break;

            case "END":
                endCall(senderId, call.getCallUuid(), "Call ended by user");
                break;

            default:
                log.warn("Unknown signaling message type received: {}", type);
                throw new BadRequestException("Unknown signaling message type: " + type);
        }
    }

    @Transactional(readOnly = true)
    public CallSessionResponse getCallSession(Long userId, String callUuid) {
        CallSession call = getCallByUuid(callUuid);
        if (!call.isParticipant(userId)) {
            throw new ForbiddenException("You are not authorized to view this call session.");
        }
        return mapToResponse(call, userId);
    }

    @Transactional(readOnly = true)
    public CallSessionResponse getActiveCall(Long userId) {
        List<CallSession> active = callSessionRepository.findActiveCallsForUser(userId);
        if (active.isEmpty()) {
            return null;
        }
        return mapToResponse(active.get(0), userId);
    }

    @Transactional(readOnly = true)
    public List<CallSessionResponse> getMatchCallHistory(Long userId, Long matchId, int page, int size) {
        Match match = matchRepository.findById(matchId)
                .orElseThrow(() -> new ResourceNotFoundException("Match not found"));

        if (!match.getUser1().getId().equals(userId) && !match.getUser2().getId().equals(userId)) {
            throw new ForbiddenException("You are not authorized to view call history for this match.");
        }

        int clampedPage = Math.max(page, 0);
        int clampedSize = Math.min(Math.max(size, 1), 50);

        return callSessionRepository.findByMatchIdOrderByCreatedAtDesc(matchId, PageRequest.of(clampedPage, clampedSize))
                .getContent()
                .stream()
                .map(call -> mapToResponse(call, userId))
                .collect(Collectors.toList());
    }

    public IceServerConfigResponse getIceServersConfig() {
        List<IceServerConfigResponse.IceServer> servers = new ArrayList<>();

        // STUN servers (Supports multiple comma/semicolon-separated entries)
        if (stunUrls != null && !stunUrls.isBlank()) {
            String[] splitStun = stunUrls.split("[,;]");
            List<String> stunList = Arrays.stream(splitStun)
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .collect(Collectors.toList());
            if (!stunList.isEmpty()) {
                servers.add(new IceServerConfigResponse.IceServer(stunList));
            }
        }

        // TURN server (Production: supports UDP/TCP/TLS transports, multiple entries, and safe credentials)
        if (turnUrl != null && !turnUrl.isBlank()) {
            String[] splitTurn = turnUrl.split("[,;]");
            List<String> turnList = Arrays.stream(splitTurn)
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .collect(Collectors.toList());
            if (!turnList.isEmpty()) {
                String u = (turnUsername != null && !turnUsername.isBlank()) ? turnUsername.trim() : null;
                String c = (turnCredential != null && !turnCredential.isBlank()) ? turnCredential.trim() : null;
                if (u != null && c != null) {
                    servers.add(new IceServerConfigResponse.IceServer(turnList, u, c));
                } else {
                    // Fallback to STUN-style config without credentials if TURN credentials are not provided
                    servers.add(new IceServerConfigResponse.IceServer(turnList));
                }
            }
        }

        // Safe fallback to public STUN if configuration is entirely empty
        if (servers.isEmpty()) {
            servers.add(new IceServerConfigResponse.IceServer(
                    List.of("stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302")
            ));
        }

        return new IceServerConfigResponse(servers);
    }

    @Scheduled(fixedDelay = 60000)
    @Transactional
    public void processCallsExceedingMaxDuration() {
        LocalDateTime cutoff = LocalDateTime.now().minusSeconds(maxDurationSeconds);
        List<CallSession> overtimeCalls = callSessionRepository.findCallsExceedingDuration(cutoff);

        for (CallSession call : overtimeCalls) {
            try {
                LocalDateTime now = LocalDateTime.now();
                int duration = 0;
                if (call.getConnectedAt() != null) {
                    duration = (int) Math.max(0, Duration.between(call.getConnectedAt(), now).getSeconds());
                }

                call.setStatus(CallStatus.ENDED);
                call.setEndedAt(now);
                call.setDurationSeconds(duration);
                call.setFailureReason("Call exceeded maximum permitted duration (" + (maxDurationSeconds / 60) + " minutes)");
                CallSession saved = callSessionRepository.save(call);

                log.info("Call {} automatically terminated after reaching maximum duration ({}s)", call.getCallUuid(), duration);

                recordCallMessage(saved);

                CallSessionResponse callerRes = mapToResponse(saved, saved.getCaller().getId());
                CallSessionResponse receiverRes = mapToResponse(saved, saved.getReceiver().getId());

                String maxDurationMsg = "Maximum call duration reached (" + (maxDurationSeconds / 60) + " minutes). Call ended.";

                CallSignalingEvent endEventCaller = new CallSignalingEvent(
                        saved.getCallUuid(),
                        saved.getMatch().getId(),
                        null,
                        saved.getCaller().getId(),
                        "CALL_ENDED",
                        saved.getCallType(),
                        CallStatus.ENDED,
                        maxDurationMsg,
                        callerRes
                );
                notifyUser(saved.getCaller().getId(), saved.getCaller().getEmail(), endEventCaller);

                CallSignalingEvent endEventReceiver = new CallSignalingEvent(
                        saved.getCallUuid(),
                        saved.getMatch().getId(),
                        null,
                        saved.getReceiver().getId(),
                        "CALL_ENDED",
                        saved.getCallType(),
                        CallStatus.ENDED,
                        maxDurationMsg,
                        receiverRes
                );
                notifyUser(saved.getReceiver().getId(), saved.getReceiver().getEmail(), endEventReceiver);
            } catch (Exception ex) {
                log.error("Error processing overtime call {}: {}", call.getCallUuid(), ex.getMessage());
            }
        }
    }

    @Scheduled(fixedDelay = 5000)
    @Transactional
    public void processExpiredRingingCalls() {
        LocalDateTime cutoff = LocalDateTime.now().minusSeconds(ringTimeoutSeconds);
        List<CallSession> expired = callSessionRepository.findExpiredRingingCalls(cutoff);

        for (CallSession call : expired) {
            try {
                call.setStatus(CallStatus.TIMEOUT);
                call.setEndedAt(LocalDateTime.now());
                call.setFailureReason("Call timed out / unanswered");
                CallSession saved = callSessionRepository.save(call);

                log.info("Call {} timed out after {} seconds", call.getCallUuid(), ringTimeoutSeconds);

                recordCallMessage(saved);

                CallSessionResponse callerRes = mapToResponse(saved, saved.getCaller().getId());
                CallSessionResponse receiverRes = mapToResponse(saved, saved.getReceiver().getId());

                CallSignalingEvent timeoutEvent = new CallSignalingEvent(
                        saved.getCallUuid(),
                        saved.getMatch().getId(),
                        null,
                        null,
                        "CALL_TIMEOUT",
                        saved.getCallType(),
                        CallStatus.TIMEOUT,
                        "No answer",
                        null
                );

                timeoutEvent.setRecipientId(saved.getCaller().getId());
                timeoutEvent.setSession(callerRes);
                notifyUser(saved.getCaller().getId(), saved.getCaller().getEmail(), timeoutEvent);

                timeoutEvent.setRecipientId(saved.getReceiver().getId());
                timeoutEvent.setSession(receiverRes);
                notifyUser(saved.getReceiver().getId(), saved.getReceiver().getEmail(), timeoutEvent);
            } catch (Exception ex) {
                log.error("Error processing expired call {}: {}", call.getCallUuid(), ex.getMessage());
            }
        }
    }

    private CallSession getCallByUuid(String callUuid) {
        return callSessionRepository.findByCallUuidWithDetails(callUuid)
                .orElseThrow(() -> new ResourceNotFoundException("Call session not found with identifier " + callUuid));
    }

    private void recordCallMessage(CallSession call) {
        if (call == null) return;
        try {
            String text;
            int dur = call.getDurationSeconds();
            String durStr = dur >= 60 ? (dur / 60) + " min" : dur + "s";
            boolean isVideo = call.getCallType() == CallType.VIDEO;
            String icon = isVideo ? "📹 " : "📞 ";

            if (call.getStatus() == CallStatus.ENDED) {
                if (dur > 0) {
                    text = icon + (isVideo ? "Video call · " : "Audio call · ") + durStr;
                } else {
                    text = icon + (isVideo ? "Video call · Ended" : "Audio call · Ended");
                }
            } else if (call.getStatus() == CallStatus.TIMEOUT || call.getStatus() == CallStatus.CANCELLED) {
                text = icon + (isVideo ? "Missed video call" : "Missed audio call");
            } else if (call.getStatus() == CallStatus.REJECTED) {
                text = icon + (isVideo ? "Declined video call" : "Declined audio call");
            } else if (call.getStatus() == CallStatus.BUSY) {
                text = icon + (isVideo ? "Video call · Busy" : "Audio call · Busy");
            } else {
                text = icon + (isVideo ? "Video call" : "Audio call");
            }

            Message message = new Message(call.getMatch(), call.getCaller(), text, MessageType.CALL);
            Message savedMsg = messageRepository.save(message);

            // Broadcast message update to conversation subscribers
            try {
                messagingTemplate.convertAndSend("/topic/match." + call.getMatch().getId(),
                        chatService.mapToMessageResponse(savedMsg, call.getCaller().getId()));
            } catch (Exception wsErr) {
                log.debug("WebSocket broadcast failed for call message: {}", wsErr.getMessage());
            }
        } catch (Exception e) {
            log.warn("Failed recording call chat history message: {}", e.getMessage());
        }
    }

    private void notifyUser(Long userId, String email, CallSignalingEvent event) {
        if (userId == null) return;
        try {
            // Direct topic per user
            messagingTemplate.convertAndSend("/topic/user." + userId + ".call", event);
        } catch (Exception e) {
            log.debug("Could not publish to /topic/user.{}.call: {}", userId, e.getMessage());
        }

        // Also notify via standard STOMP user queue if email is available
        if (email != null && !email.isBlank()) {
            try {
                messagingTemplate.convertAndSendToUser(email, "/queue/call", event);
            } catch (Exception e) {
                log.debug("Could not publish to user queue for {}: {}", email, e.getMessage());
            }
        }
    }

    private CallSessionResponse mapToResponse(CallSession session, Long currentUserId) {
        if (session == null) {
            return null;
        }
        CallSessionResponse res = new CallSessionResponse();
        res.setCallUuid(session.getCallUuid());
        res.setMatchId(session.getMatch().getId());

        User caller = session.getCaller();
        res.setCallerId(caller.getId());
        res.setCallerName(caller.getFullName());
        res.setCallerPhotoUrl(resolvePhotoUrl(caller.getId()));

        User receiver = session.getReceiver();
        res.setReceiverId(receiver.getId());
        res.setReceiverName(receiver.getFullName());
        res.setReceiverPhotoUrl(resolvePhotoUrl(receiver.getId()));

        res.setCallType(session.getCallType());
        res.setStatus(session.getStatus());
        res.setDurationSeconds(session.getDurationSeconds());
        res.setStartedAt(session.getStartedAt() != null ? session.getStartedAt().toString() : null);
        res.setAcceptedAt(session.getAcceptedAt() != null ? session.getAcceptedAt().toString() : null);
        res.setConnectedAt(session.getConnectedAt() != null ? session.getConnectedAt().toString() : null);
        res.setEndedAt(session.getEndedAt() != null ? session.getEndedAt().toString() : null);
        res.setFailureReason(session.getFailureReason());
        res.setCaller(caller.getId().equals(currentUserId));

        return res;
    }

    private String resolvePhotoUrl(Long userId) {
        List<UserPhoto> photos = photoRepository.findByUserIdOrderByDisplayOrderAsc(userId);
        return photos.stream()
                .filter(p -> Boolean.TRUE.equals(p.getIsPrimary()) && !p.isPrivate() && p.isApproved())
                .map(UserPhoto::getPhotoUrl)
                .findFirst()
                .orElseGet(() -> photos.stream()
                        .filter(p -> !p.isPrivate() && p.isApproved())
                        .map(UserPhoto::getPhotoUrl)
                        .findFirst()
                        .orElseGet(() -> profileRepository.findByUserId(userId)
                                .map(UserProfile::getPrimaryPhotoUrl)
                                .orElse(null)));
    }
}
