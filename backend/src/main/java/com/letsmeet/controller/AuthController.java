package com.letsmeet.controller;

import com.letsmeet.dto.request.*;
import com.letsmeet.dto.response.ApiResponse;
import com.letsmeet.dto.response.AuthResponse;
import com.letsmeet.dto.response.PhoneOtpSendResponse;
import com.letsmeet.dto.response.UserProfileResponse;
import com.letsmeet.security.CustomUserDetails;
import com.letsmeet.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Authentication", description = "Endpoints for registration, login, token refresh and session state")
public class AuthController {

    private final AuthService authService;

    @Value("${app.cookie.secure:false}")
    private boolean secureCookie;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    @Operation(summary = "Register new Let's Meet member with dossier onboarding basics")
    public ResponseEntity<ApiResponse<AuthResponse>> register(
            @Valid @RequestBody RegisterRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse response
    ) {
        String clientIp = httpRequest != null ? httpRequest.getRemoteAddr() : null;
        String userAgent = httpRequest != null ? httpRequest.getHeader("User-Agent") : null;
        AuthResponse authResponse = authService.register(request, clientIp, userAgent);
        setAuthCookies(response, authResponse);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Welcome to Let's Meet. Your intentional journey begins.", authResponse));
    }

    @PostMapping("/login")
    @Operation(summary = "Authenticate user credentials and receive JWT tokens")
    public ResponseEntity<ApiResponse<AuthResponse>> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletResponse response
    ) {
        AuthResponse authResponse = authService.login(request);
        setAuthCookies(response, authResponse);
        return ResponseEntity.ok(ApiResponse.success("Authentication successful", authResponse));
    }

    @PostMapping("/otp/send")
    @Operation(summary = "Send mobile OTP verification code")
    public ResponseEntity<ApiResponse<PhoneOtpSendResponse>> sendOtp(
            @Valid @RequestBody PhoneOtpSendRequest request
    ) {
        PhoneOtpSendResponse res = authService.sendPhoneOtp(request.getPhoneNumber());
        return ResponseEntity.ok(ApiResponse.success(res));
    }

    @PostMapping("/otp/verify")
    @Operation(summary = "Verify mobile OTP and authenticate/register user")
    public ResponseEntity<ApiResponse<AuthResponse>> verifyOtp(
            @Valid @RequestBody PhoneOtpVerifyRequest request,
            HttpServletResponse response
    ) {
        AuthResponse authResponse = authService.verifyPhoneOtp(request.getPhoneNumber(), request.getOtp());
        setAuthCookies(response, authResponse);
        return ResponseEntity.ok(ApiResponse.success("Phone authentication successful", authResponse));
    }

    @PostMapping("/refresh")
    @Operation(summary = "Refresh expired access token using valid refresh token")
    public ResponseEntity<ApiResponse<AuthResponse>> refresh(
            @RequestBody(required = false) RefreshTokenRequest request,
            @CookieValue(name = "refreshToken", required = false) String cookieRefreshToken,
            HttpServletResponse response
    ) {
        String token = (request != null && request.getRefreshToken() != null && !request.getRefreshToken().isBlank())
                ? request.getRefreshToken()
                : cookieRefreshToken;

                RefreshTokenRequest req = (request != null && request.getRefreshToken() != null && !request.getRefreshToken().isBlank())
                ? request
                : new RefreshTokenRequest(cookieRefreshToken);
        AuthResponse authResponse = authService.refreshToken(req);
        setAuthCookies(response, authResponse);
        return ResponseEntity.ok(ApiResponse.success("Session refreshed", authResponse));
    }

    @PostMapping("/logout")
    @Operation(summary = "Log out user, invalidate session in database, and clear cookies")
    public ResponseEntity<ApiResponse<Void>> logout(
            @CookieValue(name = "refreshToken", required = false) String cookieRefreshToken,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            HttpServletResponse response
    ) {
        Long userId = userDetails != null ? userDetails.getId() : null;
        authService.logout(cookieRefreshToken, userId);

        ResponseCookie clearCookie = ResponseCookie.from("refreshToken", "")
                .httpOnly(true)
                .secure(secureCookie)
                .path("/api/auth")
                .maxAge(0)
                .sameSite("Lax")
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, clearCookie.toString());

        return ResponseEntity.ok(ApiResponse.success("Logged out successfully"));
    }

    @GetMapping("/me")
    @Operation(summary = "Get current authenticated user profile and state")
    public ResponseEntity<ApiResponse<UserProfileResponse>> getCurrentUser(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        if (userDetails == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Not authenticated", "UNAUTHORIZED"));
        }
        UserProfileResponse profile = authService.getCurrentUser(userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success(profile));
    }

    @PostMapping("/forgot-password")
    @Operation(summary = "Request password reset instructions safely without user enumeration")
    public ResponseEntity<ApiResponse<Void>> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        authService.forgotPassword(request);
        return ResponseEntity.ok(ApiResponse.success("If an account with that email exists, recovery instructions have been sent."));
    }

    @PostMapping("/reset-password")
    @Operation(summary = "Reset password using verified one-time cryptographic recovery token")
    public ResponseEntity<ApiResponse<Void>> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        authService.resetPassword(request);
        return ResponseEntity.ok(ApiResponse.success("Password has been successfully updated. Please log in with your new password."));
    }

    @GetMapping("/verify-email")
    @Operation(summary = "Verify member email address using verification token link")
    public ResponseEntity<ApiResponse<Void>> verifyEmailGet(@RequestParam(name = "token") String token) {
        authService.verifyEmail(token);
        return ResponseEntity.ok(ApiResponse.success("Email verified successfully"));
    }

    @PostMapping("/verify-email")
    @Operation(summary = "Verify member email address using token or code")
    public ResponseEntity<ApiResponse<Void>> verifyEmailPost(
            @RequestBody(required = false) Map<String, String> requestBody,
            @RequestParam(required = false) String token
    ) {
        String rawToken = token;
        if (rawToken == null && requestBody != null) {
            rawToken = requestBody.get("token");
            if (rawToken == null) {
                rawToken = requestBody.get("otp");
            }
        }
        authService.verifyEmail(rawToken);
        return ResponseEntity.ok(ApiResponse.success("Email verified successfully"));
    }

    @PostMapping("/resend-verification")
    @Operation(summary = "Resend email verification link")
    public ResponseEntity<ApiResponse<Void>> resendVerification(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody(required = false) Map<String, String> requestBody
    ) {
        Long userId = userDetails != null ? userDetails.getId() : null;
        String email = requestBody != null ? requestBody.get("email") : null;
        authService.resendVerificationEmail(userId, email);
        return ResponseEntity.ok(ApiResponse.success("Verification instructions have been sent to your email."));
    }

    private void setAuthCookies(HttpServletResponse response, AuthResponse authResponse) {
        if (authResponse.getRefreshToken() != null) {
            ResponseCookie refreshCookie = ResponseCookie.from("refreshToken", authResponse.getRefreshToken())
                    .httpOnly(true)
                    .secure(secureCookie)
                    .path("/api/auth")
                    .maxAge(7 * 24 * 3600)
                    .sameSite("Lax")
                    .build();
            response.addHeader(HttpHeaders.SET_COOKIE, refreshCookie.toString());
        }
    }
}
