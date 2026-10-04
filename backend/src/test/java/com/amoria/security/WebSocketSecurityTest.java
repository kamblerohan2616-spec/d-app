package com.amoria.security;

import com.amoria.dto.request.SendMessageRequest;
import com.amoria.dto.response.MessageResponse;
import com.amoria.entity.User;
import com.amoria.entity.enums.UserStatus;
import com.amoria.exception.UnauthorizedException;
import com.amoria.service.ChatService;
import com.amoria.websocket.ChatWebSocketController;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.MessageBuilder;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;

import java.security.Principal;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class WebSocketSecurityTest {

    @Mock
    private JwtService jwtService;
    @Mock
    private CustomUserDetailsService userDetailsService;
    @Mock
    private ChatService chatService;
    @Mock
    private com.amoria.repository.MatchRepository matchRepository;
    @Mock
    private com.amoria.repository.BlockRepository blockRepository;
    @Mock
    private org.springframework.messaging.simp.SimpMessagingTemplate messagingTemplate;

    @InjectMocks
    private WebSocketAuthInterceptor authInterceptor;

    private User sampleUser;
    private CustomUserDetails userDetails;

    @BeforeEach
    void setUp() {
        sampleUser = new User();
        sampleUser.setId(42L);
        sampleUser.setEmail("julian.vance@amoria.test");
        sampleUser.setStatus(UserStatus.ACTIVE);
        userDetails = new CustomUserDetails(sampleUser);
    }

    @Test
    void interceptor_ValidJwt_AuthenticatesSuccessfully() {
        StompHeaderAccessor accessor = StompHeaderAccessor.create(StompCommand.CONNECT);
        accessor.setNativeHeader("Authorization", "Bearer valid_stomp_jwt");
        accessor.setLeaveMutable(true);
        Message<?> message = MessageBuilder.createMessage(new byte[0], accessor.getMessageHeaders());

        when(jwtService.isTokenValid("valid_stomp_jwt")).thenReturn(true);
        when(jwtService.extractUsername("valid_stomp_jwt")).thenReturn("julian.vance@amoria.test");
        when(userDetailsService.loadUserByUsername("julian.vance@amoria.test")).thenReturn(userDetails);

        Message<?> result = authInterceptor.preSend(message, mock(MessageChannel.class));
        assertNotNull(result);

        StompHeaderAccessor resultAccessor = StompHeaderAccessor.wrap(result);
        assertNotNull(resultAccessor.getUser());
        assertEquals("julian.vance@amoria.test", resultAccessor.getUser().getName());
    }

    @Test
    void interceptor_MissingJwt_ThrowsAccessDenied() {
        StompHeaderAccessor accessor = StompHeaderAccessor.create(StompCommand.CONNECT);
        Message<?> message = MessageBuilder.createMessage(new byte[0], accessor.getMessageHeaders());

        assertThrows(AccessDeniedException.class, () -> authInterceptor.preSend(message, mock(MessageChannel.class)));
    }

    @Test
    void interceptor_InvalidJwt_ThrowsAccessDenied() {
        StompHeaderAccessor accessor = StompHeaderAccessor.create(StompCommand.CONNECT);
        accessor.setNativeHeader("Authorization", "Bearer forged_jwt");
        Message<?> message = MessageBuilder.createMessage(new byte[0], accessor.getMessageHeaders());

        when(jwtService.isTokenValid("forged_jwt")).thenReturn(false);

        assertThrows(AccessDeniedException.class, () -> authInterceptor.preSend(message, mock(MessageChannel.class)));
    }

    @Test
    void interceptor_BannedUser_ThrowsAccessDenied() {
        sampleUser.setStatus(UserStatus.BANNED);
        CustomUserDetails bannedUserDetails = new CustomUserDetails(sampleUser);
        StompHeaderAccessor accessor = StompHeaderAccessor.create(StompCommand.CONNECT);
        accessor.setNativeHeader("Authorization", "Bearer banned_user_jwt");
        accessor.setLeaveMutable(true);
        Message<?> message = MessageBuilder.createMessage(new byte[0], accessor.getMessageHeaders());

        when(jwtService.isTokenValid("banned_user_jwt")).thenReturn(true);
        when(jwtService.extractUsername("banned_user_jwt")).thenReturn("julian.vance@amoria.test");
        when(userDetailsService.loadUserByUsername("julian.vance@amoria.test")).thenReturn(bannedUserDetails);

        assertThrows(AccessDeniedException.class, () -> authInterceptor.preSend(message, mock(MessageChannel.class)));
    }

    @Test
    void interceptor_AuthorizedMatchSubscribe_Succeeds() {
        User user2 = new User();
        user2.setId(88L);
        com.amoria.entity.Match match = new com.amoria.entity.Match(sampleUser, user2, 92);
        match.setId(100L);
        match.setActive(true);

        when(matchRepository.findById(100L)).thenReturn(java.util.Optional.of(match));

        StompHeaderAccessor accessor = StompHeaderAccessor.create(StompCommand.SUBSCRIBE);
        accessor.setDestination("/topic/match.100");
        UsernamePasswordAuthenticationToken auth =
                new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
        accessor.setUser(auth);
        accessor.setLeaveMutable(true);
        Message<?> message = MessageBuilder.createMessage(new byte[0], accessor.getMessageHeaders());

        Message<?> result = authInterceptor.preSend(message, mock(MessageChannel.class));
        assertNotNull(result);
    }

    @Test
    void interceptor_UnauthorizedMatchSubscribe_ThrowsAccessDenied() {
        User user1 = new User();
        user1.setId(901L);
        User user2 = new User();
        user2.setId(902L);
        com.amoria.entity.Match match = new com.amoria.entity.Match(user1, user2, 85);
        match.setId(200L);
        match.setActive(true);

        when(matchRepository.findById(200L)).thenReturn(java.util.Optional.of(match));

        StompHeaderAccessor accessor = StompHeaderAccessor.create(StompCommand.SUBSCRIBE);
        accessor.setDestination("/topic/match.200");
        // User 42 attempts to eavesdrop on match 200 between users 901 & 902
        UsernamePasswordAuthenticationToken auth =
                new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
        accessor.setUser(auth);
        accessor.setLeaveMutable(true);
        Message<?> message = MessageBuilder.createMessage(new byte[0], accessor.getMessageHeaders());

        assertThrows(AccessDeniedException.class, () -> authInterceptor.preSend(message, mock(MessageChannel.class)));
    }

    @Test
    void interceptor_InactiveMatchSubscribe_ThrowsAccessDenied() {
        User user2 = new User();
        user2.setId(88L);
        com.amoria.entity.Match match = new com.amoria.entity.Match(sampleUser, user2, 92);
        match.setId(100L);
        match.setActive(false); // Inactive match

        when(matchRepository.findById(100L)).thenReturn(java.util.Optional.of(match));

        StompHeaderAccessor accessor = StompHeaderAccessor.create(StompCommand.SUBSCRIBE);
        accessor.setDestination("/topic/match.100");
        UsernamePasswordAuthenticationToken auth =
                new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
        accessor.setUser(auth);
        accessor.setLeaveMutable(true);
        Message<?> message = MessageBuilder.createMessage(new byte[0], accessor.getMessageHeaders());

        assertThrows(AccessDeniedException.class, () -> authInterceptor.preSend(message, mock(MessageChannel.class)));
    }

    @Test
    void interceptor_UnauthorizedMatchSend_ThrowsAccessDenied() {
        User user1 = new User();
        user1.setId(901L);
        User user2 = new User();
        user2.setId(902L);
        com.amoria.entity.Match match = new com.amoria.entity.Match(user1, user2, 85);
        match.setId(200L);
        match.setActive(true);

        when(matchRepository.findById(200L)).thenReturn(java.util.Optional.of(match));

        StompHeaderAccessor accessor = StompHeaderAccessor.create(StompCommand.SEND);
        accessor.setDestination("/app/chat.sendMessage/200");
        UsernamePasswordAuthenticationToken auth =
                new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
        accessor.setUser(auth);
        accessor.setLeaveMutable(true);
        Message<?> message = MessageBuilder.createMessage(new byte[0], accessor.getMessageHeaders());

        assertThrows(AccessDeniedException.class, () -> authInterceptor.preSend(message, mock(MessageChannel.class)));
    }

    @Test
    void webSocketController_AuthenticatedSender_DerivesIdentityFromPrincipal() {
        ChatWebSocketController controller = new ChatWebSocketController(chatService, messagingTemplate);

        UsernamePasswordAuthenticationToken auth =
                new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());

        SendMessageRequest request = new SendMessageRequest("Hello from verified STOMP session!");
        MessageResponse expectedResponse = new MessageResponse();
        expectedResponse.setId(101L);
        expectedResponse.setContent("Hello from verified STOMP session!");

        when(chatService.sendMessage(eq(42L), eq(777L), eq(request))).thenReturn(expectedResponse);

        MessageResponse response = controller.sendMessage(777L, request, auth, null);

        assertNotNull(response);
        assertEquals(101L, response.getId());
        verify(chatService, times(1)).sendMessage(eq(42L), eq(777L), eq(request));
        verify(messagingTemplate, times(1)).convertAndSend(eq("/topic/match.777"), eq(expectedResponse));
    }

    @Test
    void webSocketController_UnauthenticatedSender_ThrowsUnauthorized() {
        ChatWebSocketController controller = new ChatWebSocketController(chatService, messagingTemplate);
        SendMessageRequest request = new SendMessageRequest("Imposter message");

        assertThrows(UnauthorizedException.class, () -> controller.sendMessage(777L, request, null, null));
        verify(chatService, never()).sendMessage(any(), any(), any());
    }
}
