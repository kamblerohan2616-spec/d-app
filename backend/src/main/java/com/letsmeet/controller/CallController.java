package com.letsmeet.controller;

import com.letsmeet.dto.request.InitiateCallRequest;
import com.letsmeet.dto.response.ApiResponse;
import com.letsmeet.dto.response.CallSessionResponse;
import com.letsmeet.dto.response.IceServerConfigResponse;
import com.letsmeet.security.CustomUserDetails;
import com.letsmeet.service.CallService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/calls")
@Tag(name = "Calling", description = "WebRTC Audio & Video Calling between matched members")
public class CallController {

    private final CallService callService;

    public CallController(CallService callService) {
        this.callService = callService;
    }

    @PostMapping("/initiate")
    @Operation(summary = "Initiate an audio or video call with a matched member")
    public ResponseEntity<ApiResponse<CallSessionResponse>> initiateCall(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody InitiateCallRequest request
    ) {
        CallSessionResponse session = callService.initiateCall(userDetails.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Call initiated", session));
    }

    @PostMapping("/{callUuid}/accept")
    @Operation(summary = "Accept an incoming call")
    public ResponseEntity<ApiResponse<CallSessionResponse>> acceptCall(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String callUuid
    ) {
        CallSessionResponse session = callService.acceptCall(userDetails.getId(), callUuid);
        return ResponseEntity.ok(ApiResponse.success("Call accepted", session));
    }

    @PostMapping("/{callUuid}/reject")
    @Operation(summary = "Decline/reject an incoming call")
    public ResponseEntity<ApiResponse<CallSessionResponse>> rejectCall(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String callUuid,
            @RequestBody(required = false) Map<String, String> body
    ) {
        String reason = body != null ? body.get("reason") : null;
        CallSessionResponse session = callService.rejectCall(userDetails.getId(), callUuid, reason);
        return ResponseEntity.ok(ApiResponse.success("Call rejected", session));
    }

    @PostMapping("/{callUuid}/cancel")
    @Operation(summary = "Cancel an outgoing call before it is answered")
    public ResponseEntity<ApiResponse<CallSessionResponse>> cancelCall(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String callUuid
    ) {
        CallSessionResponse session = callService.cancelCall(userDetails.getId(), callUuid);
        return ResponseEntity.ok(ApiResponse.success("Call cancelled", session));
    }

    @PostMapping("/{callUuid}/end")
    @Operation(summary = "Terminate an active call session")
    public ResponseEntity<ApiResponse<CallSessionResponse>> endCall(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String callUuid,
            @RequestBody(required = false) Map<String, String> body
    ) {
        String reason = body != null ? body.get("reason") : null;
        CallSessionResponse session = callService.endCall(userDetails.getId(), callUuid, reason);
        return ResponseEntity.ok(ApiResponse.success("Call ended", session));
    }

    @GetMapping("/ice-servers")
    @Operation(summary = "Retrieve configured WebRTC STUN/TURN ICE servers")
    public ResponseEntity<ApiResponse<IceServerConfigResponse>> getIceServers(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        IceServerConfigResponse config = callService.getIceServersConfig();
        return ResponseEntity.ok(ApiResponse.success(config));
    }

    @GetMapping("/active")
    @Operation(summary = "Get current active call session for authenticated member if any exists")
    public ResponseEntity<ApiResponse<CallSessionResponse>> getActiveCall(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        CallSessionResponse active = callService.getActiveCall(userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success(active));
    }

    @GetMapping("/{callUuid}")
    @Operation(summary = "Get specific call session details")
    public ResponseEntity<ApiResponse<CallSessionResponse>> getCallDetails(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String callUuid
    ) {
        CallSessionResponse session = callService.getCallSession(userDetails.getId(), callUuid);
        return ResponseEntity.ok(ApiResponse.success(session));
    }

    @GetMapping("/matches/{matchId}/history")
    @Operation(summary = "Get call history between matched members")
    public ResponseEntity<ApiResponse<List<CallSessionResponse>>> getCallHistory(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long matchId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "30") int size
    ) {
        List<CallSessionResponse> history = callService.getMatchCallHistory(userDetails.getId(), matchId, page, size);
        return ResponseEntity.ok(ApiResponse.success(history));
    }
}
