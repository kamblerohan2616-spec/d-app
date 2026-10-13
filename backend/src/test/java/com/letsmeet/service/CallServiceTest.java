package com.letsmeet.service;

import com.letsmeet.dto.request.CallSignalingRequest;
import com.letsmeet.dto.request.InitiateCallRequest;
import com.letsmeet.dto.response.CallSessionResponse;
import com.letsmeet.entity.CallSession;
import com.letsmeet.entity.Match;
import com.letsmeet.entity.User;
import com.letsmeet.entity.enums.CallStatus;
import com.letsmeet.entity.enums.CallType;
import com.letsmeet.entity.enums.UserStatus;
import com.letsmeet.exception.BadRequestException;
import com.letsmeet.exception.ConflictException;
import com.letsmeet.exception.ForbiddenException;
import com.letsmeet.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.messaging.simp.SimpMessagingTemplate;

import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CallServiceTest {

    @Mock
    private CallSessionRepository callSessionRepository;

    @Mock
    private MatchRepository matchRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private UserProfileRepository profileRepository;

    @Mock
    private UserPhotoRepository photoRepository;

    @Mock
    private BlockRepository blockRepository;

    @Mock
    private UserPreferenceRepository preferenceRepository;

    @Mock
    private MessageRepository messageRepository;

    @Mock
    private ChatService chatService;

    @Mock
    private SimpMessagingTemplate messagingTemplate;

    @InjectMocks
    private CallService callService;

    private User caller;
    private User receiver;
    private Match match;

    @BeforeEach
    void setUp() {
        caller = new User("caller@letsmeet.test", "hash");
        caller.setId(1L);
        caller.setStatus(UserStatus.ACTIVE);

        receiver = new User("receiver@letsmeet.test", "hash");
        receiver.setId(2L);
        receiver.setStatus(UserStatus.ACTIVE);

        match = new Match(caller, receiver, 92);
        match.setId(10L);
        match.setIsActive(true);
    }

    @Test
    @DisplayName("Initiate call succeeds when match is active and neither party is blocked or busy")
    void initiateCall_Success() {
        InitiateCallRequest request = new InitiateCallRequest(10L, CallType.VIDEO);

        when(matchRepository.findById(10L)).thenReturn(Optional.of(match));
        when(userRepository.findById(1L)).thenReturn(Optional.of(caller));
        when(blockRepository.isBlocked(1L, 2L)).thenReturn(false);
        when(blockRepository.isBlocked(2L, 1L)).thenReturn(false);
        when(preferenceRepository.findByUserId(2L)).thenReturn(Optional.empty());
        when(callSessionRepository.findActiveCallsForUser(1L)).thenReturn(Collections.emptyList());
        when(callSessionRepository.findActiveCallsForUser(2L)).thenReturn(Collections.emptyList());
        when(callSessionRepository.save(any(CallSession.class))).thenAnswer(invocation -> invocation.getArgument(0));

        CallSessionResponse response = callService.initiateCall(1L, request);

        assertNotNull(response);
        assertEquals(10L, response.getMatchId());
        assertEquals(1L, response.getCallerId());
        assertEquals(2L, response.getReceiverId());
        assertEquals(CallType.VIDEO, response.getCallType());
        assertEquals(CallStatus.RINGING, response.getStatus());

        verify(messagingTemplate, atLeastOnce()).convertAndSend(eq("/topic/user.2.call"), any(Object.class));
    }

    @Test
    @DisplayName("Initiate call fails with ForbiddenException when users have a block relationship")
    void initiateCall_Blocked_ThrowsForbidden() {
        InitiateCallRequest request = new InitiateCallRequest(10L, CallType.AUDIO);

        when(matchRepository.findById(10L)).thenReturn(Optional.of(match));
        when(userRepository.findById(1L)).thenReturn(Optional.of(caller));
        when(blockRepository.isBlocked(1L, 2L)).thenReturn(true);

        assertThrows(ForbiddenException.class, () -> callService.initiateCall(1L, request));
        verify(callSessionRepository, never()).save(any(CallSession.class));
    }

    @Test
    @DisplayName("Initiate call fails with ConflictException when receiver is already on another call")
    void initiateCall_ReceiverBusy_ThrowsConflict() {
        InitiateCallRequest request = new InitiateCallRequest(10L, CallType.VIDEO);

        when(matchRepository.findById(10L)).thenReturn(Optional.of(match));
        when(userRepository.findById(1L)).thenReturn(Optional.of(caller));
        when(blockRepository.isBlocked(1L, 2L)).thenReturn(false);
        when(blockRepository.isBlocked(2L, 1L)).thenReturn(false);
        when(preferenceRepository.findByUserId(2L)).thenReturn(Optional.empty());
        when(callSessionRepository.findActiveCallsForUser(1L)).thenReturn(Collections.emptyList());

        CallSession existingCall = new CallSession("existing-uuid", match, receiver, caller, CallType.AUDIO);
        existingCall.setStatus(CallStatus.CONNECTED);
        when(callSessionRepository.findActiveCallsForUser(2L)).thenReturn(List.of(existingCall));

        assertThrows(ConflictException.class, () -> callService.initiateCall(1L, request));
    }

    @Test
    @DisplayName("Accept call succeeds for receiver and transitions status to ACCEPTED")
    void acceptCall_Receiver_Success() {
        CallSession call = new CallSession("test-uuid", match, caller, receiver, CallType.VIDEO);
        call.setStatus(CallStatus.RINGING);

        when(callSessionRepository.findByCallUuidWithDetails("test-uuid")).thenReturn(Optional.of(call));
        when(callSessionRepository.save(any(CallSession.class))).thenAnswer(invocation -> invocation.getArgument(0));

        CallSessionResponse response = callService.acceptCall(2L, "test-uuid");

        assertNotNull(response);
        assertEquals(CallStatus.ACCEPTED, response.getStatus());
        verify(messagingTemplate, atLeastOnce()).convertAndSend(eq("/topic/user.1.call"), any(Object.class));
    }

    @Test
    @DisplayName("Accept call fails with ForbiddenException when attempted by caller or unauthorized user")
    void acceptCall_Caller_ThrowsForbidden() {
        CallSession call = new CallSession("test-uuid", match, caller, receiver, CallType.VIDEO);
        call.setStatus(CallStatus.RINGING);

        when(callSessionRepository.findByCallUuidWithDetails("test-uuid")).thenReturn(Optional.of(call));

        assertThrows(ForbiddenException.class, () -> callService.acceptCall(1L, "test-uuid"));
    }

    @Test
    @DisplayName("End call terminates session and computes duration")
    void endCall_Participant_Success() {
        CallSession call = new CallSession("test-uuid", match, caller, receiver, CallType.VIDEO);
        call.setStatus(CallStatus.CONNECTED);
        call.setConnectedAt(java.time.LocalDateTime.now().minusSeconds(120));

        when(callSessionRepository.findByCallUuidWithDetails("test-uuid")).thenReturn(Optional.of(call));
        when(userRepository.getReferenceById(1L)).thenReturn(caller);
        when(callSessionRepository.save(any(CallSession.class))).thenAnswer(invocation -> invocation.getArgument(0));

        CallSessionResponse response = callService.endCall(1L, "test-uuid", "Normal termination");

        assertNotNull(response);
        assertEquals(CallStatus.ENDED, response.getStatus());
        assertTrue(response.getDurationSeconds() >= 119);
        verify(messageRepository, times(1)).save(any());
    }

    @Test
    @DisplayName("Signaling message from non-participant is rejected with ForbiddenException")
    void signaling_UnauthorizedSender_ThrowsForbidden() {
        CallSession call = new CallSession("test-uuid", match, caller, receiver, CallType.VIDEO);
        call.setStatus(CallStatus.RINGING);

        when(callSessionRepository.findByCallUuidWithDetails("test-uuid")).thenReturn(Optional.of(call));

        CallSignalingRequest request = new CallSignalingRequest("test-uuid", "OFFER", "mock-sdp");

        assertThrows(ForbiddenException.class, () -> callService.processSignalingMessage(999L, request));
    }

    @Test
    @DisplayName("getIceServersConfig parses multiple STUN and TURN URLs and credentials cleanly")
    void getIceServersConfig_WithTurnAndStun_Success() {
        org.springframework.test.util.ReflectionTestUtils.setField(callService, "stunUrls", "stun:stun.l.google.com:19302, stun:stun1.l.google.com:19302");
        org.springframework.test.util.ReflectionTestUtils.setField(callService, "turnUrl", "turn:turn.letsmeet.com:3478?transport=udp, turns:turn.letsmeet.com:5349?transport=tcp");
        org.springframework.test.util.ReflectionTestUtils.setField(callService, "turnUsername", "letsmeet_user");
        org.springframework.test.util.ReflectionTestUtils.setField(callService, "turnCredential", "letsmeet_pass");

        com.letsmeet.dto.response.IceServerConfigResponse response = callService.getIceServersConfig();

        assertNotNull(response);
        assertEquals(2, response.getIceServers().size());

        com.letsmeet.dto.response.IceServerConfigResponse.IceServer stunServer = response.getIceServers().get(0);
        assertEquals(2, stunServer.getUrls().size());
        assertNull(stunServer.getUsername());

        com.letsmeet.dto.response.IceServerConfigResponse.IceServer turnServer = response.getIceServers().get(1);
        assertEquals(2, turnServer.getUrls().size());
        assertEquals("letsmeet_user", turnServer.getUsername());
        assertEquals("letsmeet_pass", turnServer.getCredential());
    }

    @Test
    @DisplayName("getIceServersConfig falls back cleanly when TURN credentials are missing")
    void getIceServersConfig_MissingTurnCredentials_FallsBackWithoutCrash() {
        org.springframework.test.util.ReflectionTestUtils.setField(callService, "stunUrls", "stun:stun.l.google.com:19302");
        org.springframework.test.util.ReflectionTestUtils.setField(callService, "turnUrl", "turn:turn.letsmeet.com:3478");
        org.springframework.test.util.ReflectionTestUtils.setField(callService, "turnUsername", "");
        org.springframework.test.util.ReflectionTestUtils.setField(callService, "turnCredential", "");

        com.letsmeet.dto.response.IceServerConfigResponse response = callService.getIceServersConfig();

        assertNotNull(response);
        assertEquals(2, response.getIceServers().size());
        // TURN server exists without credentials attached
        assertNull(response.getIceServers().get(1).getUsername());
        assertNull(response.getIceServers().get(1).getCredential());
    }

    @Test
    @DisplayName("processCallsExceedingMaxDuration automatically terminates calls connected beyond max duration")
    void processCallsExceedingMaxDuration_TerminatesSession() {
        org.springframework.test.util.ReflectionTestUtils.setField(callService, "maxDurationSeconds", 7200);

        CallSession overtimeCall = new CallSession("overtime-uuid", match, caller, receiver, CallType.VIDEO);
        overtimeCall.setStatus(CallStatus.CONNECTED);
        overtimeCall.setConnectedAt(java.time.LocalDateTime.now().minusSeconds(7300));

        when(callSessionRepository.findCallsExceedingDuration(any(java.time.LocalDateTime.class)))
                .thenReturn(List.of(overtimeCall));
        when(callSessionRepository.save(any(CallSession.class))).thenAnswer(invocation -> invocation.getArgument(0));

        callService.processCallsExceedingMaxDuration();

        assertEquals(CallStatus.ENDED, overtimeCall.getStatus());
        assertTrue(overtimeCall.getDurationSeconds() >= 7200);
        assertNotNull(overtimeCall.getFailureReason());
        verify(callSessionRepository, atLeastOnce()).save(overtimeCall);
        verify(messageRepository, times(1)).save(any());
        verify(messagingTemplate, atLeastOnce()).convertAndSend(eq("/topic/user.1.call"), any(Object.class));
        verify(messagingTemplate, atLeastOnce()).convertAndSend(eq("/topic/user.2.call"), any(Object.class));
    }
}
