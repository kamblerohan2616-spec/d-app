package com.amoria.service;

import com.amoria.dto.request.ForgotPasswordRequest;
import com.amoria.dto.request.LoginRequest;
import com.amoria.dto.request.RefreshTokenRequest;
import com.amoria.dto.request.RegisterRequest;
import com.amoria.dto.request.ResetPasswordRequest;
import com.amoria.dto.response.AuthResponse;
import com.amoria.dto.response.UserProfileResponse;
import com.amoria.entity.Role;
import com.amoria.entity.User;
import com.amoria.entity.UserPhoto;
import com.amoria.entity.UserPreference;
import com.amoria.entity.UserProfile;
import com.amoria.entity.enums.UserStatus;
import com.amoria.exception.BadRequestException;
import com.amoria.exception.ConflictException;
import com.amoria.exception.ResourceNotFoundException;
import com.amoria.exception.UnauthorizedException;
import com.amoria.repository.RoleRepository;
import com.amoria.repository.UserPhotoRepository;
import com.amoria.repository.UserPreferenceRepository;
import com.amoria.repository.UserProfileRepository;
import com.amoria.repository.UserRepository;
import com.amoria.security.CustomUserDetails;
import com.amoria.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.Period;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final UserProfileRepository profileRepository;
    private final UserPreferenceRepository preferenceRepository;
    private final UserPhotoRepository photoRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    public AuthService(UserRepository userRepository,
                       RoleRepository roleRepository,
                       UserProfileRepository profileRepository,
                       UserPreferenceRepository preferenceRepository,
                       UserPhotoRepository photoRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService,
                       AuthenticationManager authenticationManager) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.profileRepository = profileRepository;
        this.preferenceRepository = preferenceRepository;
        this.photoRepository = photoRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail().toLowerCase().trim())) {
            throw new ConflictException("Email is already registered. Please log in or use a different email.");
        }

        // Validate age >= 18
        if (request.getDateOfBirth() != null) {
            int age = Period.between(request.getDateOfBirth(), LocalDate.now()).getYears();
            if (age < 18) {
                throw new BadRequestException("You must be at least 18 years old to join Amoria.");
            }
        }

        // Default role ROLE_USER
        Role userRole = roleRepository.findByName("ROLE_USER")
                .orElseGet(() -> roleRepository.save(new Role("ROLE_USER", "Standard Amoria Member")));

        User user = new User();
        user.setEmail(request.getEmail().toLowerCase().trim());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setFullName(request.getFullName().trim());
        user.setStatus(UserStatus.ACTIVE);
        user.setVerified(false);
        user.setRoles(new HashSet<>(Collections.singletonList(userRole)));

        User savedUser = userRepository.save(user);

        // Initialize UserProfile safely (check if already attached via cascade)
        UserProfile profile = profileRepository.findByUserId(savedUser.getId())
                .orElseGet(() -> new UserProfile(savedUser));
        profile.setDateOfBirth(request.getDateOfBirth());
        profile.setGender(request.getGender());
        profile.setRelationshipIntention(request.getRelationshipIntention());
        profile.setProfileCompletionPercentage(25); // Initial basic completion
        profile = profileRepository.save(profile);

        // Initialize default UserPreference safely
        final UserProfile finalProfile = profile;
        UserPreference preference = preferenceRepository.findByUserId(savedUser.getId())
                .orElseGet(() -> new UserPreference(savedUser));
        if (request.getRelationshipIntention() != null) {
            preference.setRelationshipIntention(request.getRelationshipIntention());
        }
        preference = preferenceRepository.save(preference);

        CustomUserDetails userDetails = new CustomUserDetails(savedUser);
        String accessToken = jwtService.generateToken(userDetails);
        String refreshToken = jwtService.generateRefreshToken(userDetails);

        UserProfileResponse userDto = mapToUserProfileResponse(savedUser, profile, preference);

        return new AuthResponse(accessToken, refreshToken, 86400000L, userDto);
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail().toLowerCase().trim(),
                        request.getPassword()
                )
        );

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        User user = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (user.getStatus() == UserStatus.BANNED) {
            throw new BadRequestException("Your account has been permanently suspended for safety violations.");
        }
        if (user.getStatus() == UserStatus.SUSPENDED) {
            throw new BadRequestException("Your account is temporarily suspended. Please contact Amoria Concierge.");
        }

        user.updateLastActive();
        userRepository.save(user);

        String accessToken = jwtService.generateToken(userDetails);
        String refreshToken = jwtService.generateRefreshToken(userDetails);

        UserProfile profile = profileRepository.findByUserId(user.getId()).orElse(null);
        UserPreference preference = preferenceRepository.findByUserId(user.getId()).orElse(null);
        UserProfileResponse userDto = mapToUserProfileResponse(user, profile, preference);

        return new AuthResponse(accessToken, refreshToken, 86400000L, userDto);
    }

    @Transactional(readOnly = true)
    public AuthResponse refreshToken(RefreshTokenRequest request) {
        String token = request.getRefreshToken();
        if (!jwtService.isTokenValid(token)) {
            throw new UnauthorizedException("Invalid or expired refresh token. Please log in again.");
        }

        String email = jwtService.extractUsername(token);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UnauthorizedException("User not found."));

        CustomUserDetails userDetails = new CustomUserDetails(user);
        String newAccessToken = jwtService.generateToken(userDetails);
        String newRefreshToken = jwtService.generateRefreshToken(userDetails);

        UserProfile profile = profileRepository.findByUserId(user.getId()).orElse(null);
        UserPreference preference = preferenceRepository.findByUserId(user.getId()).orElse(null);
        UserProfileResponse userDto = mapToUserProfileResponse(user, profile, preference);

        return new AuthResponse(newAccessToken, newRefreshToken, 86400000L, userDto);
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
        // Find user by email; if exists, set reset token or acknowledge request
        userRepository.findByEmail(request.getEmail().toLowerCase().trim()).ifPresent(user -> {
            // Simulated secure token generation / email dispatch for recovery
        });
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        // Implement token verification or password update
        if (request.getNewPassword() == null || request.getNewPassword().length() < 8) {
            throw new BadRequestException("Password must be at least 8 characters long.");
        }
    }

    public UserProfileResponse mapToUserProfileResponse(User user, UserProfile profile, UserPreference preference) {
        UserProfileResponse res = new UserProfileResponse();
        res.setId(user.getId());
        res.setEmail(user.getEmail());
        res.setFullName(user.getFullName());
        res.setVerified(user.isVerified());
        res.setStatus(user.getStatus().name());
        res.setRoles(user.getRoles().stream().map(Role::getName).collect(Collectors.toList()));
        res.setCreatedAt(user.getCreatedAt());

        if (profile != null) {
            res.setDateOfBirth(profile.getDateOfBirth());
            res.setAge(profile.getAge());
            res.setGender(profile.getGender() != null ? profile.getGender().name() : null);
            res.setBio(profile.getBio());
            res.setCity(profile.getCity());
            res.setState(profile.getState());
            res.setCountry(profile.getCountry());
            res.setOccupation(profile.getOccupation());
            res.setEducation(profile.getEducation());
            res.setRelationshipIntention(profile.getRelationshipIntention() != null ? profile.getRelationshipIntention().name() : null);
            res.setCoreValues(profile.getCoreValues());
            res.setFamilyPlans(profile.getFamilyPlans());
            res.setLifestyle(profile.getLifestyle());
            res.setInterests(profile.getInterests());
            List<UserPhoto> userPhotos = photoRepository.findByUserIdOrderByDisplayOrderAsc(user.getId());
            String primaryUrl = userPhotos.stream()
                    .filter(p -> Boolean.TRUE.equals(p.getIsPrimary()))
                    .map(UserPhoto::getPhotoUrl)
                    .findFirst()
                    .orElse(userPhotos.isEmpty() ? profile.getPrimaryPhotoUrl() : userPhotos.get(0).getPhotoUrl());
            res.setPrimaryPhotoUrl(primaryUrl);
            res.setProfileCompletionPercentage(profile.getProfileCompletionPercentage());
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
            prefRes.setPreferredMinAge(preference.getPreferredMinAge());
            prefRes.setPreferredMaxAge(preference.getPreferredMaxAge());
            prefRes.setPreferredGender(preference.getPreferredGender() != null ? preference.getPreferredGender().name() : null);
            prefRes.setMaxDistanceKm(preference.getMaxDistanceKm());
            prefRes.setRelationshipIntention(preference.getRelationshipIntention() != null ? preference.getRelationshipIntention().name() : null);
            prefRes.setPreferredValues(preference.getPreferredValues());
            prefRes.setPreferredFamilyPlans(preference.getPreferredFamilyPlans());
            prefRes.setDealbreakers(preference.getDealbreakers());
            res.setPreferences(prefRes);
        }

        return res;
    }
}
