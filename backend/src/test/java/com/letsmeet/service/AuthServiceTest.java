package com.letsmeet.service;

import com.letsmeet.dto.request.ForgotPasswordRequest;
import com.letsmeet.dto.request.LoginRequest;
import com.letsmeet.dto.request.RegisterRequest;
import com.letsmeet.dto.request.ResetPasswordRequest;
import com.letsmeet.dto.response.AuthResponse;
import com.letsmeet.entity.PasswordResetToken;
import com.letsmeet.entity.RefreshToken;
import com.letsmeet.entity.Role;
import com.letsmeet.entity.User;
import com.letsmeet.entity.enums.Gender;
import com.letsmeet.entity.enums.RelationshipIntention;
import com.letsmeet.entity.enums.UserStatus;
import com.letsmeet.exception.BadRequestException;
import com.letsmeet.exception.ConflictException;
import com.letsmeet.exception.UnauthorizedException;
import com.letsmeet.entity.EmailVerificationToken;
import com.letsmeet.repository.EmailVerificationTokenRepository;
import com.letsmeet.repository.PasswordResetTokenRepository;
import com.letsmeet.repository.RefreshTokenRepository;
import com.letsmeet.repository.RoleRepository;
import com.letsmeet.repository.UserPhotoRepository;
import com.letsmeet.repository.UserPreferenceRepository;
import com.letsmeet.repository.UserProfileRepository;
import com.letsmeet.repository.UserRepository;
import com.letsmeet.security.CustomUserDetails;
import com.letsmeet.security.JwtService;
import com.letsmeet.util.SecurityUtils;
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
    private EmailVerificationTokenRepository emailVerificationTokenRepository;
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
        sampleUser.setEmail("test.member@letsmeet.test");
        sampleUser.setPasswordHash("hashed_password");
        sampleUser.setStatus(UserStatus.ACTIVE);
        sampleUser.setRoles(new HashSet<>(Collections.singletonList(sampleRole)));
    }

    @Test
    void register_Success() {
        RegisterRequest req = new RegisterRequest();
        req.setEmail("new.member@letsmeet.test");
        req.setPassword("Password123!");
        req.setFullName("Claire Dupont");
        req.setDateOfBirth(LocalDate.of(1995, 3, 15));
        req.setGender(Gender.FEMALE);
        req.setRelationshipIntention(RelationshipIntention.COMMITTED_RELATIONSHIP);
        req.setTermsAccepted(true);
        req.setPrivacyAccepted(true);
        req.setAgeConfirmed(true);

        when(userRepository.existsByEmail("new.member@letsmeet.test")).thenReturn(false);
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
        verify(emailVerificationTokenRepository, times(1)).save(any(EmailVerificationToken.class));
        verify(emailService, times(1)).sendEmailVerification(any(), any(), any());
    }

    @Test
    void register_Underage_ThrowsBadRequest() {
        RegisterRequest req = new RegisterRequest();
        req.setEmail("underage@letsmeet.test");
        req.setPassword("Password123!");
        req.setFullName("Young Person");
        req.setDateOfBirth(LocalDate.now().minusYears(16)); // 16 years old
        req.setGender(Gender.FEMALE);
        req.setRelationshipIntention(RelationshipIntention.COMMITTED_RELATIONSHIP);
        req.setTermsAccepted(true);
        req.setPrivacyAccepted(true);
        req.setAgeConfirmed(true);

        assertThrows(BadRequestException.class, () -> authService.register(req));
    }

    @Test
    void register_FutureDob_ThrowsBadRequest() {
        RegisterRequest req = new RegisterRequest();
        req.setEmail("future@letsmeet.test");
        req.setPassword("Password123!");
        req.setFullName("Time Traveler");
        req.setDateOfBirth(LocalDate.now().plusDays(1)); // future date
        req.setGender(Gender.FEMALE);
        req.setRelationshipIntention(RelationshipIntention.COMMITTED_RELATIONSHIP);
        req.setTermsAccepted(true);
        req.setPrivacyAccepted(true);
        req.setAgeConfirmed(true);

        assertThrows(BadRequestException.class, () -> authService.register(req));
    }

    @Test
    void register_MissingTerms_ThrowsBadRequest() {
        RegisterRequest req = new RegisterRequest();
        req.setEmail("noterms@letsmeet.test");
        req.setPassword("Password123!");
        req.setFullName("No Terms");
        req.setDateOfBirth(LocalDate.of(1995, 1, 1));
        req.setGender(Gender.FEMALE);
        req.setRelationshipIntention(RelationshipIntention.COMMITTED_RELATIONSHIP);
        req.setTermsAccepted(false);
        req.setPrivacyAccepted(true);
        req.setAgeConfirmed(true);

        BadRequestException ex = assertThrows(BadRequestException.class, () -> authService.register(req));
        assertTrue(ex.getMessage().contains("Terms of Use"));
    }

    @Test
    void register_MissingPrivacy_ThrowsBadRequest() {
        RegisterRequest req = new RegisterRequest();
        req.setEmail("noprivacy@letsmeet.test");
        req.setPassword("Password123!");
        req.setFullName("No Privacy");
        req.setDateOfBirth(LocalDate.of(1995, 1, 1));
        req.setGender(Gender.FEMALE);
        req.setRelationshipIntention(RelationshipIntention.COMMITTED_RELATIONSHIP);
        req.setTermsAccepted(true);
        req.setPrivacyAccepted(false);
        req.setAgeConfirmed(true);

        BadRequestException ex = assertThrows(BadRequestException.class, () -> authService.register(req));
        assertTrue(ex.getMessage().contains("Privacy Policy"));
    }

    @Test
    void register_MissingAgeConfirmation_ThrowsBadRequest() {
        RegisterRequest req = new RegisterRequest();
        req.setEmail("noage@letsmeet.test");
        req.setPassword("Password123!");
        req.setFullName("No Age Confirm");
        req.setDateOfBirth(LocalDate.of(1995, 1, 1));
        req.setGender(Gender.FEMALE);
        req.setRelationshipIntention(RelationshipIntention.COMMITTED_RELATIONSHIP);
        req.setTermsAccepted(true);
        req.setPrivacyAccepted(true);
        req.setAgeConfirmed(false);

        BadRequestException ex = assertThrows(BadRequestException.class, () -> authService.register(req));
        assertTrue(ex.getMessage().contains("18 years of age"));
    }

    @Test
    void register_MissingGender_ThrowsBadRequest() {
        RegisterRequest req = new RegisterRequest();
        req.setEmail("nogender@letsmeet.test");
        req.setPassword("Password123!");
        req.setFullName("No Gender");
        req.setDateOfBirth(LocalDate.of(1995, 1, 1));
        req.setGender(null);
        req.setRelationshipIntention(RelationshipIntention.COMMITTED_RELATIONSHIP);
        req.setTermsAccepted(true);
        req.setPrivacyAccepted(true);
        req.setAgeConfirmed(true);

        BadRequestException ex = assertThrows(BadRequestException.class, () -> authService.register(req));
        assertTrue(ex.getMessage().contains("Gender is required"));
    }

    @Test
    void register_MissingRelationshipIntention_ThrowsBadRequest() {
        RegisterRequest req = new RegisterRequest();
        req.setEmail("nointention@letsmeet.test");
        req.setPassword("Password123!");
        req.setFullName("No Intention");
        req.setDateOfBirth(LocalDate.of(1995, 1, 1));
        req.setGender(Gender.FEMALE);
        req.setRelationshipIntention(null);
        req.setTermsAccepted(true);
        req.setPrivacyAccepted(true);
        req.setAgeConfirmed(true);

        BadRequestException ex = assertThrows(BadRequestException.class, () -> authService.register(req));
        assertTrue(ex.getMessage().contains("Relationship intention is required"));
    }

    @Test
    void register_DuplicateEmail_ThrowsConflict() {
        RegisterRequest req = new RegisterRequest();
        req.setEmail("existing@letsmeet.test");
        req.setPassword("Password123!");
        req.setFullName("Duplicate User");
        req.setDateOfBirth(LocalDate.of(1992, 1, 1));
        req.setGender(Gender.FEMALE);
        req.setRelationshipIntention(RelationshipIntention.COMMITTED_RELATIONSHIP);
        req.setTermsAccepted(true);
        req.setPrivacyAccepted(true);
        req.setAgeConfirmed(true);

        when(userRepository.existsByEmail("existing@letsmeet.test")).thenReturn(true);

        assertThrows(ConflictException.class, () -> authService.register(req));
    }

    @Test
    void login_Success() {
        LoginRequest req = new LoginRequest("test.member@letsmeet.test", "Password123!");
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
        LoginRequest req = new LoginRequest("banned@letsmeet.test", "Password123!");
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
        ForgotPasswordRequest req = new ForgotPasswordRequest("test.member@letsmeet.test");
        when(userRepository.findByEmail("test.member@letsmeet.test")).thenReturn(Optional.of(sampleUser));

        authService.forgotPassword(req);

        verify(passwordResetTokenRepository, times(1)).invalidateAllByUserId(eq(sampleUser.getId()), any());
        verify(passwordResetTokenRepository, times(1)).save(any(PasswordResetToken.class));
        verify(emailService, times(1)).sendPasswordResetEmail(eq("test.member@letsmeet.test"), any());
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

    @Test
    void verifyEmail_ValidToken_SetsEmailVerifiedTrue() {
        String rawToken = "valid_email_token_12345";
        String tokenHash = SecurityUtils.hashSha256(rawToken);

        EmailVerificationToken token = new EmailVerificationToken(sampleUser, tokenHash, Instant.now().plusSeconds(3600));

        when(emailVerificationTokenRepository.findByTokenHash(tokenHash)).thenReturn(Optional.of(token));

        authService.verifyEmail(rawToken);

        assertTrue(sampleUser.isEmailVerified(), "User email must be marked as verified");
        assertTrue(token.isUsed(), "Token must be marked as used");
        assertNotNull(token.getUsedAt(), "Token usedAt must be set");
        verify(userRepository, times(1)).save(sampleUser);
        verify(emailVerificationTokenRepository, times(1)).save(token);
    }

    @Test
    void verifyEmail_InvalidToken_ThrowsBadRequest() {
        String rawToken = "unknown_token";
        String tokenHash = SecurityUtils.hashSha256(rawToken);

        when(emailVerificationTokenRepository.findByTokenHash(tokenHash)).thenReturn(Optional.empty());

        assertThrows(BadRequestException.class, () -> authService.verifyEmail(rawToken));
    }

    @Test
    void verifyEmail_ExpiredToken_ThrowsBadRequest() {
        String rawToken = "expired_token";
        String tokenHash = SecurityUtils.hashSha256(rawToken);

        EmailVerificationToken token = new EmailVerificationToken(sampleUser, tokenHash, Instant.now().minusSeconds(10));

        when(emailVerificationTokenRepository.findByTokenHash(tokenHash)).thenReturn(Optional.of(token));

        assertThrows(BadRequestException.class, () -> authService.verifyEmail(rawToken));
    }

    @Test
    void resendVerificationEmail_SendsNewToken() {
        when(userRepository.findById(sampleUser.getId())).thenReturn(Optional.of(sampleUser));

        authService.resendVerificationEmail(sampleUser.getId(), null);

        verify(emailVerificationTokenRepository, times(1)).deleteByUserId(sampleUser.getId());
        verify(emailVerificationTokenRepository, times(1)).save(any(EmailVerificationToken.class));
        verify(emailService, times(1)).sendEmailVerification(eq(sampleUser.getEmail()), any(), eq(sampleUser.getFullName()));
    }
}
