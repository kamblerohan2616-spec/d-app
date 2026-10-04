package com.amoria.service;

import com.amoria.dto.request.ForgotPasswordRequest;
import com.amoria.dto.request.LoginRequest;
import com.amoria.dto.request.RegisterRequest;
import com.amoria.dto.request.ResetPasswordRequest;
import com.amoria.dto.response.AuthResponse;
import com.amoria.entity.PasswordResetToken;
import com.amoria.entity.RefreshToken;
import com.amoria.entity.Role;
import com.amoria.entity.User;
import com.amoria.entity.enums.Gender;
import com.amoria.entity.enums.RelationshipIntention;
import com.amoria.entity.enums.UserStatus;
import com.amoria.exception.BadRequestException;
import com.amoria.exception.ConflictException;
import com.amoria.exception.UnauthorizedException;
import com.amoria.repository.PasswordResetTokenRepository;
import com.amoria.repository.RefreshTokenRepository;
import com.amoria.repository.RoleRepository;
import com.amoria.repository.UserPhotoRepository;
import com.amoria.repository.UserPreferenceRepository;
import com.amoria.repository.UserProfileRepository;
import com.amoria.repository.UserRepository;
import com.amoria.security.CustomUserDetails;
import com.amoria.security.JwtService;
import com.amoria.util.SecurityUtils;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Collections;
import java.util.HashSet;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class AuthServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private RoleRepository roleRepository;
    @Mock
    private UserProfileRepository profileRepository;
    @Mock
    private UserPreferenceRepository preferenceRepository;
    @Mock
    private UserPhotoRepository photoRepository;
    @Mock
    private RefreshTokenRepository refreshTokenRepository;
    @Mock
    private PasswordResetTokenRepository passwordResetTokenRepository;
    @Mock
    private EmailService emailService;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private JwtService jwtService;
    @Mock
    private AuthenticationManager authenticationManager;

    @InjectMocks
    private AuthService authService;

    private User sampleUser;
    private Role sampleRole;

    @BeforeEach
    void setUp() {
        sampleRole = new Role("ROLE_USER", "Standard Member");
        sampleUser = new User();
        sampleUser.setId(100L);
        sampleUser.setEmail("test.member@amoria.test");
        sampleUser.setPasswordHash("hashed_password");
        sampleUser.setStatus(UserStatus.ACTIVE);
        sampleUser.setRoles(new HashSet<>(Collections.singletonList(sampleRole)));
    }

    @Test
    void register_Success() {
        RegisterRequest req = new RegisterRequest();
        req.setEmail("new.member@amoria.test");
        req.setPassword("Password123!");
        req.setFullName("Claire Dupont");
        req.setDateOfBirth(LocalDate.of(1995, 3, 15));
        req.setGender(Gender.FEMALE);
        req.setRelationshipIntention(RelationshipIntention.COMMITTED_RELATIONSHIP);
        req.setTermsAccepted(true);

        when(userRepository.existsByEmail("new.member@amoria.test")).thenReturn(false);
        when(roleRepository.findByName("ROLE_USER")).thenReturn(Optional.of(sampleRole));
        when(passwordEncoder.encode(any())).thenReturn("hashed_secret");
        when(userRepository.save(any(User.class))).thenReturn(sampleUser);
        when(profileRepository.findByUserId(any())).thenReturn(Optional.empty());
        when(profileRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(preferenceRepository.findByUserId(any())).thenReturn(Optional.empty());
        when(preferenceRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(jwtService.generateToken(any())).thenReturn("mock_access_jwt");
        when(jwtService.generateRefreshToken(any())).thenReturn("mock_refresh_jwt");

        AuthResponse res = authService.register(req);

        assertNotNull(res);
        assertEquals("mock_access_jwt", res.getAccessToken());
        assertEquals("mock_refresh_jwt", res.getRefreshToken());
        verify(refreshTokenRepository, times(1)).save(any(RefreshToken.class));
        verify(emailService, times(1)).sendWelcomeEmail(any(), any());
    }

    @Test
    void register_Underage_ThrowsBadRequest() {
        RegisterRequest req = new RegisterRequest();
        req.setEmail("underage@amoria.test");
        req.setPassword("Password123!");
        req.setFullName("Young Person");
        req.setDateOfBirth(LocalDate.now().minusYears(16)); // 16 years old
        req.setTermsAccepted(true);

        assertThrows(BadRequestException.class, () -> authService.register(req));
    }

    @Test
    void register_DuplicateEmail_ThrowsConflict() {
        RegisterRequest req = new RegisterRequest();
        req.setEmail("existing@amoria.test");
        req.setPassword("Password123!");
        req.setFullName("Duplicate User");
        req.setDateOfBirth(LocalDate.of(1992, 1, 1));
        req.setTermsAccepted(true);

        when(userRepository.existsByEmail("existing@amoria.test")).thenReturn(true);

        assertThrows(ConflictException.class, () -> authService.register(req));
    }

    @Test
    void login_Success() {
        LoginRequest req = new LoginRequest("test.member@amoria.test", "Password123!");
        Authentication auth = mock(Authentication.class);
        CustomUserDetails userDetails = new CustomUserDetails(sampleUser);

        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class))).thenReturn(auth);
        when(auth.getPrincipal()).thenReturn(userDetails);
        when(userRepository.findById(100L)).thenReturn(Optional.of(sampleUser));
        when(jwtService.generateToken(any())).thenReturn("valid_login_token");
        when(jwtService.generateRefreshToken(any())).thenReturn("valid_refresh_token");

        AuthResponse res = authService.login(req);

        assertNotNull(res);
        assertEquals("valid_login_token", res.getAccessToken());
        verify(refreshTokenRepository, times(1)).save(any(RefreshToken.class));
    }

    @Test
    void login_BannedUser_ThrowsBadRequest() {
        sampleUser.setStatus(UserStatus.BANNED);
        LoginRequest req = new LoginRequest("banned@amoria.test", "Password123!");
        Authentication auth = mock(Authentication.class);
        CustomUserDetails userDetails = new CustomUserDetails(sampleUser);

        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class))).thenReturn(auth);
        when(auth.getPrincipal()).thenReturn(userDetails);
        when(userRepository.findById(100L)).thenReturn(Optional.of(sampleUser));

        assertThrows(BadRequestException.class, () -> authService.login(req));
    }

    @Test
    void refreshToken_Rotation_Success() {
        String rawToken = "sample_raw_refresh_token";
        String tokenHash = SecurityUtils.hashSha256(rawToken);

        RefreshToken storedToken = new RefreshToken(sampleUser, tokenHash, Instant.now().plusSeconds(3600));

        when(jwtService.isTokenValid(rawToken)).thenReturn(true);
        when(refreshTokenRepository.findByTokenHash(tokenHash)).thenReturn(Optional.of(storedToken));
        when(jwtService.generateToken(any())).thenReturn("new_access_token");
        when(jwtService.generateRefreshToken(any())).thenReturn("new_refresh_token");

        AuthResponse res = authService.refreshToken(rawToken);

        assertNotNull(res);
        assertEquals("new_access_token", res.getAccessToken());
        assertEquals("new_refresh_token", res.getRefreshToken());
        assertTrue(storedToken.isRevoked(), "Old refresh token must be revoked on rotation");
        verify(refreshTokenRepository, atLeastOnce()).save(any(RefreshToken.class));
    }

    @Test
    void refreshToken_ReusedRevokedToken_ThrowsUnauthorizedAndRevokesAll() {
        String rawToken = "reused_revoked_token";
        String tokenHash = SecurityUtils.hashSha256(rawToken);

        RefreshToken revokedToken = new RefreshToken(sampleUser, tokenHash, Instant.now().plusSeconds(3600));
        revokedToken.setRevoked(true);

        when(jwtService.isTokenValid(rawToken)).thenReturn(true);
        when(refreshTokenRepository.findByTokenHash(tokenHash)).thenReturn(Optional.of(revokedToken));

        assertThrows(UnauthorizedException.class, () -> authService.refreshToken(rawToken));
        verify(refreshTokenRepository, times(1)).revokeAllByUserId(eq(sampleUser.getId()), any());
    }

    @Test
    void forgotPassword_ExistingUser_GeneratesTokenAndSendsEmail() {
        ForgotPasswordRequest req = new ForgotPasswordRequest("test.member@amoria.test");
        when(userRepository.findByEmail("test.member@amoria.test")).thenReturn(Optional.of(sampleUser));

        authService.forgotPassword(req);

        verify(passwordResetTokenRepository, times(1)).invalidateAllByUserId(eq(sampleUser.getId()), any());
        verify(passwordResetTokenRepository, times(1)).save(any(PasswordResetToken.class));
        verify(emailService, times(1)).sendPasswordResetEmail(eq("test.member@amoria.test"), any());
    }

    @Test
    void resetPassword_ValidToken_UpdatesPasswordAndRevokesSessions() {
        String rawToken = "valid_reset_token";
        String tokenHash = SecurityUtils.hashSha256(rawToken);

        PasswordResetToken resetToken = new PasswordResetToken(sampleUser, tokenHash, Instant.now().plusSeconds(1800));

        ResetPasswordRequest req = new ResetPasswordRequest();
        req.setToken(rawToken);
        req.setNewPassword("BrandNewSecurePassword123!");

        when(passwordResetTokenRepository.findByTokenHash(tokenHash)).thenReturn(Optional.of(resetToken));
        when(passwordEncoder.encode("BrandNewSecurePassword123!")).thenReturn("new_hash");

        authService.resetPassword(req);

        assertTrue(resetToken.isUsed());
        verify(userRepository, times(1)).save(sampleUser);
        verify(refreshTokenRepository, times(1)).revokeAllByUserId(eq(sampleUser.getId()), any());
    }
}
