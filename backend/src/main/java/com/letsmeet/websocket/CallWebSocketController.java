package com.letsmeet.websocket;

import com.letsmeet.dto.request.CallSignalingRequest;
import com.letsmeet.dto.request.InitiateCallRequest;
import com.letsmeet.dto.response.CallSessionResponse;
import com.letsmeet.exception.UnauthorizedException;
import com.letsmeet.security.CustomUserDetails;
import com.letsmeet.service.CallService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Controller;

import java.security.Principal;
import java.util.Map;

@Controller
public class CallWebSocketController {

    private static final Logger log = LoggerFactory.getLogger(CallWebSocketController.class);

    private final CallService callService;

    public CallWebSocketController(CallService callService) {
        this.callService = callService;
    }

    @MessageMapping("/call.start")
    public void startCall(
            @Valid @Payload InitiateCallRequest request,
            Principal principal,
            SimpMessageHeaderAccessor headerAccessor
    ) {
        Long senderId = extractAuthenticatedUserId(principal, headerAccessor);
        log.info("WebSocket /call.start received from user {}", senderId);
        callService.initiateCall(senderId, request);
    }

    @MessageMapping("/call.accept")
    public void acceptCall(
            @Payload Map<String, String> payload,
            Principal principal,
            SimpMessageHeaderAccessor headerAccessor
    ) {
        Long senderId = extractAuthenticatedUserId(principal, headerAccessor);
        String callUuid = payload.get("callUuid");
        log.info("WebSocket /call.accept for call {} from user {}", callUuid, senderId);
        callService.acceptCall(senderId, callUuid);
    }

    @MessageMapping("/call.reject")
    public void rejectCall(
            @Payload Map<String, String> payload,
            Principal principal,
            SimpMessageHeaderAccessor headerAccessor
    ) {
        Long senderId = extractAuthenticatedUserId(principal, headerAccessor);
        String callUuid = payload.get("callUuid");
        String reason = payload.get("reason");
        log.info("WebSocket /call.reject for call {} from user {}", callUuid, senderId);
        callService.rejectCall(senderId, callUuid, reason);
    }

    @MessageMapping("/call.cancel")
    public void cancelCall(
            @Payload Map<String, String> payload,
            Principal principal,
            SimpMessageHeaderAccessor headerAccessor
    ) {
        Long senderId = extractAuthenticatedUserId(principal, headerAccessor);
        String callUuid = payload.get("callUuid");
        log.info("WebSocket /call.cancel for call {} from user {}", callUuid, senderId);
        callService.cancelCall(senderId, callUuid);
    }

    @MessageMapping("/call.offer")
    public void sendOffer(
            @Valid @Payload CallSignalingRequest request,
            Principal principal,
            SimpMessageHeaderAccessor headerAccessor
    ) {
        Long senderId = extractAuthenticatedUserId(principal, headerAccessor);
        request.setType("CALL_OFFER");
        callService.processSignalingMessage(senderId, request);
    }

    @MessageMapping("/call.answer")
    public void sendAnswer(
            @Valid @Payload CallSignalingRequest request,
            Principal principal,
            SimpMessageHeaderAccessor headerAccessor
    ) {
        Long senderId = extractAuthenticatedUserId(principal, headerAccessor);
        request.setType("CALL_ANSWER");
        callService.processSignalingMessage(senderId, request);
    }

    @MessageMapping("/call.ice")
    public void sendIceCandidate(
            @Valid @Payload CallSignalingRequest request,
            Principal principal,
            SimpMessageHeaderAccessor headerAccessor
    ) {
        Long senderId = extractAuthenticatedUserId(principal, headerAccessor);
        request.setType("ICE_CANDIDATE");
        callService.processSignalingMessage(senderId, request);
    }

    @MessageMapping("/call.connected")
    public void notifyConnected(
            @Valid @Payload CallSignalingRequest request,
            Principal principal,
            SimpMessageHeaderAccessor headerAccessor
    ) {
        Long senderId = extractAuthenticatedUserId(principal, headerAccessor);
        request.setType("CONNECTED");
        callService.processSignalingMessage(senderId, request);
    }

    @MessageMapping("/call.end")
    public void endCall(
            @Payload Map<String, String> payload,
            Principal principal,
            SimpMessageHeaderAccessor headerAccessor
    ) {
        Long senderId = extractAuthenticatedUserId(principal, headerAccessor);
        String callUuid = payload.get("callUuid");
        String reason = payload.get("reason");
        log.info("WebSocket /call.end for call {} from user {}", callUuid, senderId);
        callService.endCall(senderId, callUuid, reason);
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

        throw new UnauthorizedException("WebSocket call rejected: You must be authenticated to interact with calls.");
    }
}
