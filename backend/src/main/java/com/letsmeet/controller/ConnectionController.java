package com.letsmeet.controller;

import com.letsmeet.dto.request.SendConnectionRequest;
import com.letsmeet.dto.response.ApiResponse;
import com.letsmeet.dto.response.ConnectionResponse;
import com.letsmeet.dto.response.ConnectionUsageResponse;
import com.letsmeet.security.CustomUserDetails;
import com.letsmeet.service.ConnectionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/connections")
@Tag(name = "Connections", description = "Member connection requests, free allowance quota, and usage tracking")
public class ConnectionController {

    private final ConnectionService connectionService;

    public ConnectionController(ConnectionService connectionService) {
        this.connectionService = connectionService;
    }

    @GetMapping("/usage")
    @Operation(summary = "Get free connection allowance, used count, remaining quota, and membership tier")
    public ResponseEntity<ApiResponse<ConnectionUsageResponse>> getConnectionUsage(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        Long userId = userDetails != null ? userDetails.getId() : null;
        ConnectionUsageResponse usage = connectionService.getConnectionUsage(userId);
        return ResponseEntity.ok(ApiResponse.success(usage));
    }

    @PostMapping("/request")
    @Operation(summary = "Send a connection request to a candidate (enforces 5 free limit or active Premium)")
    public ResponseEntity<ApiResponse<ConnectionResponse>> sendConnectionRequest(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody SendConnectionRequest request
    ) {
        ConnectionResponse response = connectionService.sendConnectionRequest(userDetails.getId(), request);
        String msg = response.isMatch() ? "It's a Mutual Match! You are now connected." : "Connection request sent successfully.";
        return ResponseEntity.ok(ApiResponse.success(msg, response));
    }
}
