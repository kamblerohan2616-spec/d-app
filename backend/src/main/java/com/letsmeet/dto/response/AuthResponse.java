package com.letsmeet.dto.response;

import java.util.List;

public class AuthResponse {
    private String token;
    private String accessToken;
    private String refreshToken;
    private long expiresIn;
    private Long userId;
    private String uuid;
    private String email;
    private String firstName;
    private String lastName;
    private String primaryPhotoUrl;
    private boolean identityVerified;
    private boolean profileCompleted;
    private List<String> roles;
    private UserProfileResponse user;

    public AuthResponse() {}

    public AuthResponse(String accessToken, String refreshToken, long expiresIn, UserProfileResponse user) {
        this.token = accessToken;
        this.accessToken = accessToken;
        this.refreshToken = refreshToken;
        this.expiresIn = expiresIn;
        this.user = user;
        if (user != null) {
            this.userId = user.getUserId();
            this.firstName = user.getFirstName();
            this.lastName = user.getLastName();
            this.primaryPhotoUrl = user.getPrimaryPhotoUrl();
            this.identityVerified = user.isIdentityVerified();
            this.profileCompleted = user.getProfileCompletionScore() != null && user.getProfileCompletionScore() >= 80;
        }
    }

    public AuthResponse(String token, String refreshToken, Long userId, String uuid, String email,
                        String firstName, String lastName, String primaryPhotoUrl,
                        boolean identityVerified, boolean profileCompleted, List<String> roles) {
        this.token = token;
        this.accessToken = token;
        this.refreshToken = refreshToken;
        this.userId = userId;
        this.uuid = uuid;
        this.email = email;
        this.firstName = firstName;
        this.lastName = lastName;
        this.primaryPhotoUrl = primaryPhotoUrl;
        this.identityVerified = identityVerified;
        this.profileCompleted = profileCompleted;
        this.roles = roles;
    }

    public String getToken() { return token != null ? token : accessToken; }
    public void setToken(String token) { this.token = token; this.accessToken = token; }

    public String getAccessToken() { return accessToken != null ? accessToken : token; }
    public void setAccessToken(String accessToken) { this.accessToken = accessToken; this.token = accessToken; }

    public String getRefreshToken() { return refreshToken; }
    public void setRefreshToken(String refreshToken) { this.refreshToken = refreshToken; }

    public long getExpiresIn() { return expiresIn; }
    public void setExpiresIn(long expiresIn) { this.expiresIn = expiresIn; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getUuid() { return uuid; }
    public void setUuid(String uuid) { this.uuid = uuid; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }

    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }

    public String getPrimaryPhotoUrl() { return primaryPhotoUrl; }
    public void setPrimaryPhotoUrl(String primaryPhotoUrl) { this.primaryPhotoUrl = primaryPhotoUrl; }

    public boolean isIdentityVerified() { return identityVerified; }
    public void setIdentityVerified(boolean identityVerified) { this.identityVerified = identityVerified; }

    public boolean isProfileCompleted() { return profileCompleted; }
    public void setProfileCompleted(boolean profileCompleted) { this.profileCompleted = profileCompleted; }

    public List<String> getRoles() { return roles; }
    public void setRoles(List<String> roles) { this.roles = roles; }
    public String getRole() {
        if (roles != null && !roles.isEmpty()) {
            if (roles.contains("ROLE_SUPER_ADMIN")) return "ROLE_SUPER_ADMIN";
            if (roles.contains("ROLE_ADMIN")) return "ROLE_ADMIN";
            return roles.get(0);
        }
        if (user != null && user.getRole() != null) {
            return user.getRole();
        }
        return "ROLE_USER";
    }

    public UserProfileResponse getUser() { return user; }
    public void setUser(UserProfileResponse user) { this.user = user; }
}
