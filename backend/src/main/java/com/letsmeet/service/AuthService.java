package com.letsmeet.service;

import com.letsmeet.dto.request.*;
import com.letsmeet.dto.response.AuthResponse;
import com.letsmeet.dto.response.PhoneOtpSendResponse;
import com.letsmeet.dto.response.UserProfileResponse;
import com.letsmeet.entity.*;
import com.letsmeet.entity.enums.UserStatus;
import com.letsmeet.exception.BadRequestException;
import com.letsmeet.exception.ConflictException;
import com.letsmeet.exception.ResourceNotFoundException;
import com.letsmeet.exception.UnauthorizedException;
import com.letsmeet.repository.*;
import com.letsmeet.security.CustomUserDetails;
import com.letsmeet.security.JwtService;
import com.letsmeet.util.SecurityUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.Period;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final UserProfileRepository profileRepository;
    private final UserPreferenceRepository preferenceRepository;
    private final UserPhotoRepository photoRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final EmailVerificationTokenRepository emailVerificationTokenRepository;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    @Autowired(required = false)
    private PhoneOtpRepository phoneOtpRepository;

    @Autowired(required = false)
    private SmsService smsService;

    @Autowired(required = false)
    private LegalService legalService;

    @Value("${jwt.expiration}")
    private long jwtExpiration;

    @Value("${jwt.refresh.expiration}")
    private long refreshExpiration;

    public AuthService(UserRepository userRepository,
                       RoleRepository roleRepository,
                       UserProfileRepository profileRepository,
                       UserPreferenceRepository preferenceRepository,
                       UserPhotoRepository photoRepository,
                       RefreshTokenRepository refreshTokenRepository,
                       PasswordResetTokenRepository passwordResetTokenRepository,
                       EmailVerificationTokenRepository emailVerificationTokenRepository,
                       EmailService emailService,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService,
                       AuthenticationManager authenticationManager) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.profileRepository = profileRepository;
        this.preferenceRepository = preferenceRepository;
        this.photoRepository = photoRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.passwordResetTokenRepository = passwordResetTokenRepository;
        this.emailVerificationTokenRepository = emailVerificationTokenRepository;
        this.emailService = emailService;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
    }

    public void setPhoneOtpRepository(PhoneOtpRepository phoneOtpRepository) {
        this.phoneOtpRepository = phoneOtpRepository;
    }

    public void setSmsService(SmsService smsService) {
        this.smsService = smsService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        return register(request, null, null);
    }

    @Transactional
    public AuthResponse register(RegisterRequest request, String clientIp, String userAgent) {
        String normalizedEmail = request.getEmail().toLowerCase().trim();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new ConflictException("Email is already registered. Please log in or use a different email.");
        }

        // Date of birth is required so Let's Meet can enforce its 18+ policy.
        if (request.getDateOfBirth() == null) {
            throw new BadRequestException("Date of birth is required. Let's Meet is available only to members aged 18 and above.");
        }
        LocalDate dob = request.getDateOfBirth();
        LocalDate now = LocalDate.now();
        if (dob.isAfter(now)) {
            throw new BadRequestException("Date of birth cannot be in the future.");
        }
        int age = Period.between(dob, now).getYears();
        if (age < 18) {
            throw new BadRequestException("You must be at least 18 years old to join Let's Meet.");
        }

        // Indian IT Rules 2021 & DPDP Act 2023: Affirmative legal consents enforced independently
        if (!Boolean.TRUE.equals(request.getTermsAccepted())) {
            throw new BadRequestException("You must affirmatively agree to Let's Meet's Terms of Use and Community Guidelines.");
        }
        if (!Boolean.TRUE.equals(request.getPrivacyAccepted())) {
            throw new BadRequestException("You must affirmatively agree to Let's Meet's Privacy Policy under the DPDP Act 2023.");
        }
        if (!Boolean.TRUE.equals(request.getAgeConfirmed())) {
            throw new BadRequestException("You must confirm that you are at least 18 years of age.");
        }

        // Product requirements: Gender & Relationship Intention mandatory
        if (request.getGender() == null) {
            throw new BadRequestException("Gender is required.");
        }
        if (request.getRelationshipIntention() == null) {
            throw new BadRequestException("Relationship intention is required.");
        }

        // Default role ROLE_USER
        Role userRole = roleRepository.findByName("ROLE_USER")
                .orElseGet(() -> roleRepository.save(new Role("ROLE_USER", "Standard Let's Meet Platform member")));

        User user = new User(normalizedEmail, passwordEncoder.encode(request.getPassword()));
        user.setStatus(UserStatus.ACTIVE);
        user.setEmailVerified(false);
        user.setRoles(new HashSet<>(Collections.singletonList(userRole)));
        User savedUser = userRepository.save(user);

        if (legalService != null) {
            legalService.recordRegistrationConsents(
                    savedUser,
                    clientIp,
                    userAgent,
                    Boolean.TRUE.equals(request.getTermsAccepted()),
                    Boolean.TRUE.equals(request.getPrivacyAccepted()),
                    Boolean.TRUE.equals(request.getAgeConfirmed()),
                    request.getMarketingConsent()
            );
        }

        // Auto-initialize profile
        UserProfile profile = profileRepository.findByUserId(savedUser.getId())
                .orElseGet(() -> new UserProfile(savedUser));
        profile.setFirstName(request.getFirstName() != null ? request.getFirstName().trim() : "Let's Meet");
        profile.setLastName(request.getLastName() != null ? request.getLastName().trim() : "Member");
        profile.setDateOfBirth(request.getDateOfBirth());
        profile.setGender(request.getGender());
        profile.setCity(request.getCity());
        profile.setRelationshipIntention(request.getRelationshipIntention());
        UserProfile savedProfile = profileRepository.save(profile);

        // Auto-initialize preference
        UserPreference preference = preferenceRepository.findByUserId(savedUser.getId())
                .orElseGet(() -> new UserPreference(savedUser));
        if (request.getGender() != null) {
            preference.setPreferredGender(request.getGender().getOpposite());
        }
        if (request.getRelationshipIntention() != null) {
            preference.setRelationshipIntention(request.getRelationshipIntention());
        }
        UserPreference savedPreference = preferenceRepository.save(preference);

        CustomUserDetails userDetails = new CustomUserDetails(savedUser);
        String accessToken = jwtService.generateToken(userDetails);
        String refreshToken = jwtService.generateRefreshToken(userDetails);

        persistRefreshToken(savedUser, refreshToken);
        emailService.sendWelcomeEmail(savedUser.getEmail(), savedUser.getFullName());
        createAndSendEmailVerification(savedUser);

        UserProfileResponse userDto = mapToUserProfileResponse(savedUser, savedProfile, savedPreference);
        return new AuthResponse(accessToken, refreshToken, jwtExpiration, userDto);
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.getEmail().toLowerCase().trim();
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, request.getPassword())
        );

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        User user = userRepository.findById(userDetails.getId()).orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (user.getStatus() == UserStatus.BANNED) {
            throw new BadRequestException("Your account has been permanently suspended for safety violations.");
        }
        if (user.getStatus() == UserStatus.SUSPENDED) {
            throw new UnauthorizedException("Your account is temporarily suspended. Please contact safety support.");
        }

        user.updateLastActive();
        userRepository.save(user);

        String accessToken = jwtService.generateToken(userDetails);
        String refreshToken = jwtService.generateRefreshToken(userDetails);

        persistRefreshToken(user, refreshToken);

        UserProfile profile = profileRepository.findByUserId(user.getId()).orElse(null);
        UserPreference preference = preferenceRepository.findByUserId(user.getId()).orElse(null);
        UserProfileResponse userDto = mapToUserProfileResponse(user, profile, preference);

        return new AuthResponse(accessToken, refreshToken, jwtExpiration, userDto);
    }

    @Transactional
    public PhoneOtpSendResponse sendPhoneOtp(String phoneNumber) {
        if (phoneNumber == null || !phoneNumber.matches("^\\+?[0-9]{10,15}$")) {
            throw new BadRequestException("Please provide a valid 10-15 digit mobile phone number.");
        }
        String cleanPhone = phoneNumber.trim();

        if (phoneOtpRepository == null || smsService == null) {
            throw new BadRequestException("Phone verification service is not configured. Please try again later.");
        }

        Optional<PhoneOtp> lastOtp = phoneOtpRepository.findTopByPhoneNumberOrderByCreatedAtDesc(cleanPhone);
            if (lastOtp.isPresent() && lastOtp.get().getLastSentAt().isAfter(java.time.LocalDateTime.now().minusSeconds(60))) {
                throw new BadRequestException("Please wait 60 seconds before requesting a new verification code.");
            }

            phoneOtpRepository.deleteExpiredOrByPhone(java.time.LocalDateTime.now(), cleanPhone);

            String rawOtp = String.format("%06d", new java.security.SecureRandom().nextInt(1_000_000));
            String hashedOtp = SecurityUtils.hashSha256(rawOtp);

            PhoneOtp newOtp = new PhoneOtp(cleanPhone, hashedOtp, java.time.LocalDateTime.now().plusMinutes(5));
            phoneOtpRepository.save(newOtp);

        boolean delivered = smsService.sendOtp(cleanPhone, rawOtp);
        if (!delivered) {
            phoneOtpRepository.delete(newOtp);
            throw new BadRequestException("Unable to send verification code. Please try again later.");
        }

        return new PhoneOtpSendResponse(true, "Verification code sent successfully.", 60);
    }

    @Transactional
    public AuthResponse verifyPhoneOtp(String phoneNumber, String inputOtp) {
        if (phoneNumber == null || inputOtp == null || !inputOtp.matches("^[0-9]{6}$")) {
            throw new BadRequestException("Valid phone number and 6-digit verification code required.");
        }
        String cleanPhone = phoneNumber.trim();

        if (phoneOtpRepository == null) {
            throw new BadRequestException("SMS verification service is currently offline.");
        }

        PhoneOtp otp = phoneOtpRepository.findTopByPhoneNumberOrderByCreatedAtDesc(cleanPhone)
                .orElseThrow(() -> new BadRequestException("No active verification code found for this phone number. Please request a new code."));

        if (otp.isExpired()) {
            throw new BadRequestException("Verification code has expired. Please request a new code.");
        }

        if (otp.getAttempts() >= 3) {
            throw new BadRequestException("Too many invalid attempts. Please request a new verification code.");
        }

        String inputHash = SecurityUtils.hashSha256(inputOtp.trim());
        if (!inputHash.equals(otp.getOtpHash())) {
            otp.setAttempts(otp.getAttempts() + 1);
            phoneOtpRepository.save(otp);
            throw new BadRequestException("Incorrect verification code. Please check and try again.");
        }

        phoneOtpRepository.delete(otp);

        User user = userRepository.findByPhoneNumber(cleanPhone).orElseGet(() -> {
            String placeholderEmail = "member_" + cleanPhone.replaceAll("[^0-9]", "") + "@phone.letsmeet.com";
            User newUser = new User(placeholderEmail, passwordEncoder.encode(SecurityUtils.generateSecureToken()));
            newUser.setPhoneNumber(cleanPhone);
            newUser.setPhoneVerified(true);
            newUser.setStatus(UserStatus.ACTIVE);
            Role userRole = roleRepository.findByName("ROLE_USER")
                    .orElseGet(() -> roleRepository.save(new Role("ROLE_USER", "Standard Let's Meet Platform member")));
            newUser.getRoles().add(userRole);
            User saved = userRepository.save(newUser);

            UserProfile profile = new UserProfile(saved);
            profile.setFirstName("Member");
            profile.setLastName(cleanPhone.substring(Math.max(0, cleanPhone.length() - 4)));
            profileRepository.save(profile);

            UserPreference preference = new UserPreference(saved);
            preferenceRepository.save(preference);

            return saved;
        });

        user.setPhoneVerified(true);
        user.updateLastActive();
        userRepository.save(user);

        UserProfile profile = profileRepository.findByUserId(user.getId()).orElse(null);
        UserPreference preference = preferenceRepository.findByUserId(user.getId()).orElse(null);

        CustomUserDetails userDetails = new CustomUserDetails(user);
        String accessToken = jwtService.generateToken(userDetails);
        String refreshToken = jwtService.generateRefreshToken(userDetails);
        persistRefreshToken(user, refreshToken);

        UserProfileResponse userDto = mapToUserProfileResponse(user, profile, preference);
        return new AuthResponse(accessToken, refreshToken, jwtExpiration, userDto);
    }

    @Transactional
    public AuthResponse refreshToken(RefreshTokenRequest request) {
        if (request == null || request.getRefreshToken() == null || request.getRefreshToken().isBlank()) {
            throw new UnauthorizedException("Refresh token is required.");
        }
        return refreshToken(request.getRefreshToken());
    }

    @Transactional
    public AuthResponse refreshToken(String rawRefreshToken) {
        if (rawRefreshToken == null || rawRefreshToken.isBlank()) {
            throw new UnauthorizedException("Refresh token is required.");
        }

        if (!jwtService.isTokenValid(rawRefreshToken)) {
            throw new UnauthorizedException("Invalid refresh token.");
        }

        String tokenHash = SecurityUtils.hashSha256(rawRefreshToken);
        Optional<RefreshToken> optionalToken = refreshTokenRepository.findByTokenHash(tokenHash);

        if (optionalToken.isEmpty()) {
            throw new UnauthorizedException("Unrecognized refresh token. Please log in again.");
        }

        RefreshToken storedToken = optionalToken.get();

        if (storedToken.isRevoked() || storedToken.isExpired()) {
            refreshTokenRepository.revokeAllByUserId(storedToken.getUser().getId(), Instant.now());
            throw new UnauthorizedException("Revoked or expired session. Please log in again.");
        }

        User user = storedToken.getUser();
        if (user.getStatus() == UserStatus.BANNED || user.getStatus() == UserStatus.SUSPENDED) {
            storedToken.setRevoked(true);
            storedToken.setRevokedAt(Instant.now());
            refreshTokenRepository.save(storedToken);
            throw new UnauthorizedException("Account is not active: " + user.getStatus());
        }

        CustomUserDetails userDetails = new CustomUserDetails(user);
        String newAccessToken = jwtService.generateToken(userDetails);
        String newRefreshToken = jwtService.generateRefreshToken(userDetails);

        String newTokenHash = SecurityUtils.hashSha256(newRefreshToken);
        storedToken.setRevoked(true);
        storedToken.setRevokedAt(Instant.now());
        storedToken.setReplacedByTokenHash(newTokenHash);
        refreshTokenRepository.save(storedToken);

        UserProfile profile = profileRepository.findByUserId(user.getId()).orElse(null);
        UserPreference preference = preferenceRepository.findByUserId(user.getId()).orElse(null);
        UserProfileResponse userDto = mapToUserProfileResponse(user, profile, preference);

        return new AuthResponse(newAccessToken, newRefreshToken, jwtExpiration, userDto);
    }

    @Transactional
    public void logout(String rawRefreshToken, Long currentUserId) {
        if (rawRefreshToken != null && !rawRefreshToken.isBlank()) {
            String tokenHash = SecurityUtils.hashSha256(rawRefreshToken);
            refreshTokenRepository.findByTokenHash(tokenHash).ifPresent(token -> {
                token.setRevoked(true);
                token.setRevokedAt(Instant.now());
                refreshTokenRepository.save(token);
            });
        }

        if (currentUserId != null) {
            refreshTokenRepository.revokeAllByUserId(currentUserId, Instant.now());
        }
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getCurrentUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
        UserProfile profile = profileRepository.findByUserId(user.getId()).orElse(null);
        UserPreference preference = preferenceRepository.findByUserId(user.getId()).orElse(null);
        return mapToUserProfileResponse(user, profile, preference);
    }

    @Transactional
    public void forgotPassword(ForgotPasswordRequest request) {
        String normalizedEmail = request.getEmail().toLowerCase().trim();
        userRepository.findByEmail(normalizedEmail).ifPresent(user -> {
            if (user.getStatus() != UserStatus.BANNED) {
                passwordResetTokenRepository.invalidateAllByUserId(user.getId(), Instant.now());
                String rawToken = SecurityUtils.generateSecureToken();
                String tokenHash = SecurityUtils.hashSha256(rawToken);

                Instant expiresAt = Instant.now().plusSeconds(3600);
                PasswordResetToken resetToken = new PasswordResetToken(user, tokenHash, expiresAt);
                passwordResetTokenRepository.save(resetToken);

                emailService.sendPasswordResetEmail(user.getEmail(), rawToken);
            }
        });
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        if (request.getNewPassword() == null || request.getNewPassword().length() < 8) {
            throw new BadRequestException("Password must be at least 8 characters long.");
        }

        String rawToken = request.getToken().trim();
        String tokenHash = SecurityUtils.hashSha256(rawToken);

        PasswordResetToken resetToken = passwordResetTokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new BadRequestException("Invalid or expired password reset token."));

        if (!resetToken.isValid()) {
            throw new BadRequestException("Password reset token has expired or has already been used.");
        }

        User user = resetToken.getUser();
        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        resetToken.setUsed(true);
        resetToken.setUsedAt(Instant.now());
        passwordResetTokenRepository.save(resetToken);

        refreshTokenRepository.revokeAllByUserId(user.getId(), Instant.now());
    }

    @Transactional
    public void createAndSendEmailVerification(User user) {
        if (user == null || user.getEmail() == null) return;
        emailVerificationTokenRepository.deleteByUserId(user.getId());

        String rawToken = SecurityUtils.generateSecureToken();
        String tokenHash = SecurityUtils.hashSha256(rawToken);
        Instant expiresAt = Instant.now().plusSeconds(24 * 3600); // 24 hours validity
        EmailVerificationToken tokenEntity = new EmailVerificationToken(user, tokenHash, expiresAt);
        emailVerificationTokenRepository.save(tokenEntity);

        emailService.sendEmailVerification(user.getEmail(), rawToken, user.getFullName());
    }

    @Transactional
    public void verifyEmail(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) {
            throw new BadRequestException("Verification token is required.");
        }
        String tokenHash = SecurityUtils.hashSha256(rawToken.trim());
        EmailVerificationToken tokenEntity = emailVerificationTokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new BadRequestException("The verification link has expired or is invalid."));

        if (!tokenEntity.isValid()) {
            throw new BadRequestException("The verification token has expired or has already been used. Please request a new one.");
        }

        User user = tokenEntity.getUser();
        user.setEmailVerified(true);
        userRepository.save(user);

        tokenEntity.setUsed(true);
        tokenEntity.setUsedAt(Instant.now());
        emailVerificationTokenRepository.save(tokenEntity);
    }

    @Transactional
    public void resendVerificationEmail(Long currentUserId, String email) {
        User user = null;
        if (currentUserId != null) {
            user = userRepository.findById(currentUserId).orElse(null);
        }
        if (user == null && email != null && !email.isBlank()) {
            user = userRepository.findByEmail(email.toLowerCase().trim()).orElse(null);
        }

        // Avoid enumeration or leaking non-existent user state
        if (user == null) {
            return;
        }

        if (Boolean.TRUE.equals(user.getEmailVerified())) {
            return; // Already verified
        }

        createAndSendEmailVerification(user);
    }

    private void persistRefreshToken(User user, String rawRefreshToken) {
        String tokenHash = SecurityUtils.hashSha256(rawRefreshToken);
        Instant expiresAt = Instant.now().plusMillis(refreshExpiration);
        RefreshToken entity = new RefreshToken(user, tokenHash, expiresAt);
        refreshTokenRepository.save(entity);
    }

    public UserProfileResponse mapToUserProfileResponse(User user, UserProfile profile, UserPreference preference) {
        UserProfileResponse res = new UserProfileResponse();
        res.setId(user.getId());
        res.setUserId(user.getId());
        res.setEmail(user.getEmail());
        res.setFullName(user.getFullName());
        res.setVerified(user.isVerified());
        res.setIdentityVerified(user.isVerified());
        res.setPhoneVerified(Boolean.TRUE.equals(user.getPhoneVerified()));
        res.setEmailVerified(Boolean.TRUE.equals(user.getEmailVerified()));
        res.setIsIncognito(Boolean.TRUE.equals(user.getIsIncognito()));
        res.setPhotoShieldEnabled(Boolean.TRUE.equals(user.getPhotoShieldEnabled()));
        res.setStatus(user.getStatus().name());
        res.setRoles(user.getRoles().stream().map(Role::getName).collect(Collectors.toList()));
        res.setCreatedAt(user.getCreatedAt());

        if (profile != null) {
            res.setFirstName(profile.getFirstName());
            res.setLastName(profile.getLastName());
            res.setDateOfBirth(profile.getDateOfBirth());
            res.setAge(profile.getAge());
            res.setGender(profile.getGender() != null ? profile.getGender().name() : null);
            res.setBio(profile.getBio());
            res.setAboutMe(profile.getAboutMe());
            res.setBioHeadline(profile.getBioHeadline());
            res.setCity(profile.getCity());
            res.setState(profile.getState());
            res.setCountry(profile.getCountry());
            res.setOccupation(profile.getOccupation());
            res.setProfession(profile.getProfession());
            res.setCompany(profile.getCompany());
            res.setEducation(profile.getEducation());
            res.setEducationLevel(profile.getEducationLevel());
            res.setUniversity(profile.getUniversity());
            res.setHeightCm(profile.getHeightCm());
            res.setRelationshipIntention(profile.getRelationshipIntention() != null ? profile.getRelationshipIntention().name() : null);
            res.setCoreValues(profile.getCoreValues());
            res.setFamilyPlans(profile.getFamilyPlans());
            res.setLifestyle(profile.getLifestyle());
            res.setInterests(profile.getInterests());

            // Second-Chance / Remarriage Profile Fields
            res.setMaritalStatus(profile.getMaritalStatus() != null ? profile.getMaritalStatus().name() : null);
            res.setChildrenStatus(profile.getChildrenStatus() != null ? profile.getChildrenStatus().name() : null);
            res.setChildrenCount(profile.getChildrenCount());
            res.setChildrenLivingArrangement(profile.getChildrenLivingArrangement() != null ? profile.getChildrenLivingArrangement().name() : null);
            res.setCustodyArrangement(profile.getCustodyArrangement());
            res.setCoparentingStatus(profile.getCoparentingStatus());
            res.setFutureChildrenPreference(profile.getFutureChildrenPreference() != null ? profile.getFutureChildrenPreference().name() : null);
            res.setRemarriageTimeline(profile.getRemarriageTimeline() != null ? profile.getRemarriageTimeline().name() : null);
            res.setBlendedFamilyReadiness(profile.getBlendedFamilyReadiness());
            res.setFamilyAcceptance(profile.getFamilyAcceptance());
            res.setPreviousRelationshipBoundaries(profile.getPreviousRelationshipBoundaries());
            res.setNonNegotiables(profile.getNonNegotiables());
            res.setReligion(profile.getReligion());
            res.setCommunity(profile.getCommunity());
            res.setMotherTongue(profile.getMotherTongue());
            res.setFamilyChildrenPrivacy(profile.getFamilyChildrenPrivacy() != null ? profile.getFamilyChildrenPrivacy().name() : "PUBLIC");
            res.setRemarriagePrivacy(profile.getRemarriagePrivacy() != null ? profile.getRemarriagePrivacy().name() : "PUBLIC");

            List<UserPhoto> userPhotos = photoRepository.findByUserIdOrderByDisplayOrderAsc(user.getId());
            String primaryUrl = userPhotos.stream()
                    .filter(p -> Boolean.TRUE.equals(p.getIsPrimary()))
                    .map(UserPhoto::getPhotoUrl)
                    .findFirst()
                    .orElse(userPhotos.isEmpty() ? profile.getPrimaryPhotoUrl() : userPhotos.get(0).getPhotoUrl());
            res.setPrimaryPhotoUrl(primaryUrl);
            res.setProfileCompletionPercentage(profile.getProfileCompletionPercentage());
            res.setProfileCompletionScore(profile.getProfileCompletionPercentage());
            res.setPhotos(userPhotos.stream().map(p -> {
                UserProfileResponse.PhotoResponse photoRes = new UserProfileResponse.PhotoResponse();
                photoRes.setId(p.getId());
                photoRes.setPhotoUrl(p.getPhotoUrl());
                photoRes.setPrimary(p.isPrimary());
                photoRes.setPrivate(p.isPrivate());
                photoRes.setDisplayOrder(p.getDisplayOrder());
                photoRes.setApproved(p.isApproved());
                return photoRes;
            }).collect(Collectors.toList()));
        }

        if (preference != null) {
            UserProfileResponse.PreferenceResponse prefRes = new UserProfileResponse.PreferenceResponse();
            prefRes.setMinAge(preference.getMinAge());
            prefRes.setMaxAge(preference.getMaxAge());
            prefRes.setPreferredMinAge(preference.getPreferredMinAge());
            prefRes.setPreferredMaxAge(preference.getPreferredMaxAge());
            prefRes.setPreferredGender(preference.getPreferredGender() != null ? preference.getPreferredGender().name() : null);
            prefRes.setMaxDistanceKm(preference.getMaxDistanceKm());
            prefRes.setRelationshipIntention(preference.getRelationshipIntention() != null ? preference.getRelationshipIntention().name() : null);
            prefRes.setPreferredValues(preference.getPreferredValues());
            prefRes.setPreferredFamilyPlans(preference.getPreferredFamilyPlans());
            prefRes.setDealbreakers(preference.getDealbreakers());

            // Advanced Filters & Privacy Preferences
            prefRes.setPreferredMaritalStatus(preference.getPreferredMaritalStatus());
            prefRes.setPreferredChildrenStatus(preference.getPreferredChildrenStatus());
            prefRes.setPreferredWantsChildren(preference.getPreferredWantsChildren());
            prefRes.setPreferredRemarriageTimeline(preference.getPreferredRemarriageTimeline());
            prefRes.setPreferredReligion(preference.getPreferredReligion());
            prefRes.setPreferredCommunity(preference.getPreferredCommunity());
            prefRes.setPreferredMotherTongue(preference.getPreferredMotherTongue());

            prefRes.setProfileVisibility(preference.getProfileVisibility() != null ? preference.getProfileVisibility().name() : "EVERYONE");
            prefRes.setHideOnlineStatus(Boolean.TRUE.equals(preference.getHideOnlineStatus()));
            prefRes.setHideLastActive(Boolean.TRUE.equals(preference.getHideLastActive()));
            prefRes.setHideDistance(Boolean.TRUE.equals(preference.getHideDistance()));
            prefRes.setHideAge(Boolean.TRUE.equals(preference.getHideAge()));
            prefRes.setHideProfession(Boolean.TRUE.equals(preference.getHideProfession()));
            prefRes.setMessagePermission(preference.getMessagePermission() != null ? preference.getMessagePermission().name() : "EVERYONE");
            prefRes.setReadReceiptsEnabled(Boolean.TRUE.equals(preference.getReadReceiptsEnabled()));
            prefRes.setTypingIndicatorsEnabled(Boolean.TRUE.equals(preference.getTypingIndicatorsEnabled()));
            prefRes.setVisitorTrackingEnabled(Boolean.TRUE.equals(preference.getVisitorTrackingEnabled()));

            res.setPreferences(prefRes);
        }

        return res;
    }
}
