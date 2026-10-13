package com.letsmeet.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class RateLimitingFilter extends OncePerRequestFilter {

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final Map<String, RequestCounter> requestCounts = new ConcurrentHashMap<>();

    private static class RequestCounter {
        long windowStartTimestamp;
        int count;

        RequestCounter(long windowStart) {
            this.windowStartTimestamp = windowStart;
            this.count = 1;
        }
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        String path = request.getRequestURI();
        int limit = resolveLimitForPath(path, request.getMethod());

        if (limit > 0) {
            String identifier = resolveIdentifier(request);
            String key = identifier + ":" + getRouteKey(path);

            long currentWindow = Instant.now().getEpochSecond() / 60; // 1-minute window

            // Evict stale entries when map exceeds threshold to prevent unbounded growth in single-instance mode
            if (requestCounts.size() > 1000) {
                requestCounts.entrySet().removeIf(e -> e.getValue().windowStartTimestamp < currentWindow - 1);
            }

            RequestCounter counter = requestCounts.compute(key, (k, existing) -> {
                if (existing == null || existing.windowStartTimestamp != currentWindow) {
                    return new RequestCounter(currentWindow);
                }
                existing.count++;
                return existing;
            });

            if (counter.count > limit) {
                response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
                response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                response.setHeader("Retry-After", "60");

                Map<String, Object> errorPayload = Map.of(
                        "success", false,
                        "message", "Rate limit exceeded. Please slow down your requests.",
                        "code", "RATE_LIMIT_EXCEEDED",
                        "timestamp", Instant.now().toString(),
                        "path", path
                );

                objectMapper.writeValue(response.getOutputStream(), errorPayload);
                return;
            }
        }

        filterChain.doFilter(request, response);
    }

    private int resolveLimitForPath(String path, String method) {
        if ("POST".equalsIgnoreCase(method)) {
            if (path.contains("/api/auth/login")) return 20;
            if (path.contains("/api/auth/register")) return 10;
            if (path.contains("/api/auth/forgot-password")) return 5;
            if (path.contains("/api/auth/reset-password")) return 5;
            if (path.contains("/api/safety/verify")) return 5;
            if (path.contains("/api/memberships/payments/") && path.contains("/submit-reference")) return 10;
            if (path.contains("/api/interactions/") && path.contains("/like")) return 60;
            if (path.contains("/api/interactions/") && path.contains("/pass")) return 100;
            if (path.contains("/api/chats/") && path.contains("/messages")) return 120;
            if (path.contains("/api/safety/report")) return 10;
            if (path.contains("/api/profile/photos")) return 25;
            if (path.contains("/api/boosts")) return 10;
        }
        return -1; // No limit for other routes
    }

    private String getRouteKey(String path) {
        if (path.contains("/api/auth/login")) return "auth_login";
        if (path.contains("/api/auth/register")) return "auth_register";
        if (path.contains("/api/auth/forgot-password")) return "auth_forgot";
        if (path.contains("/api/auth/reset-password")) return "auth_reset";
        if (path.contains("/api/safety/verify")) return "verification_submit";
        if (path.contains("/api/memberships/payments/")) return "payment_reference";
        if (path.contains("/api/interactions")) return "interactions";
        if (path.contains("/api/chats")) return "chats";
        if (path.contains("/api/safety/report")) return "report";
        if (path.contains("/api/profile/photos")) return "photos";
        return "general";
    }

    private String resolveIdentifier(HttpServletRequest request) {
        org.springframework.security.core.Authentication auth =
                org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getPrincipal())) {
            return "user:" + auth.getName();
        }
        return "ip:" + getClientIp(request);
    }

    private String getClientIp(HttpServletRequest request) {
        String xf = request.getHeader("X-Forwarded-For");
        if (xf != null && !xf.isBlank()) {
            return xf.split(",")[0].trim();
        }
        return request.getRemoteAddr() != null ? request.getRemoteAddr() : "127.0.0.1";
    }
}
