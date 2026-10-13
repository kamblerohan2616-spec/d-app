package com.letsmeet.service;

import com.letsmeet.dto.request.BoostRequest;
import com.letsmeet.dto.response.BoostResponse;
import com.letsmeet.entity.ProfileBoost;
import com.letsmeet.entity.User;
import com.letsmeet.exception.BadRequestException;
import com.letsmeet.exception.ForbiddenException;
import com.letsmeet.exception.ResourceNotFoundException;
import com.letsmeet.repository.ProfileBoostRepository;
import com.letsmeet.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class BoostService {

    private static final Set<String> ALLOWED_BOOST_TYPES = Set.of("STANDARD", "SUPER_BOOST", "SPOTLIGHT");

    private final ProfileBoostRepository boostRepository;
    private final UserRepository userRepository;
    private final MembershipEntitlementService entitlementService;

    public BoostService(ProfileBoostRepository boostRepository,
                        UserRepository userRepository,
                        MembershipEntitlementService entitlementService) {
        this.boostRepository = boostRepository;
        this.userRepository = userRepository;
        this.entitlementService = entitlementService;
    }

    @Transactional
    public BoostResponse applyBoost(Long userId, BoostRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!user.isVerified()) {
            throw new ForbiddenException("Identity verification is required before activating profile visibility boosts.");
        }

        String rawType = request.getBoostType() != null ? request.getBoostType().trim().toUpperCase() : "STANDARD";
        if (!ALLOWED_BOOST_TYPES.contains(rawType)) {
            throw new BadRequestException("Invalid boost type. Allowed types: " + ALLOWED_BOOST_TYPES);
        }

        // Prevent concurrent boost stacking / abuse
        if (boostRepository.hasActiveBoost(userId, Instant.now())) {
            throw new BadRequestException("An active profile boost is already running for your profile.");
        }

        // Server-side entitlement validation (requires Premium, Elite, or purchased entitlement)
        if (!entitlementService.canApplyBoost(userId, rawType)) {
            throw new ForbiddenException("Profile boosts require an active Let's Meet Premium or Elite membership.");
        }

        // Server enforces duration strictly based on boost type (prevents arbitrary client manipulation)
        int hours;
        switch (rawType) {
            case "SUPER_BOOST":
                hours = 48;
                break;
            case "SPOTLIGHT":
                hours = 72;
                break;
            case "STANDARD":
            default:
                hours = 24;
                break;
        }

        ProfileBoost boost = new ProfileBoost(user, rawType, hours);
        ProfileBoost saved = boostRepository.save(boost);

        return mapToBoostResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<BoostResponse> getActiveBoosts(Long userId) {
        return boostRepository.findActiveBoostsByUserId(userId, Instant.now()).stream()
                .map(this::mapToBoostResponse)
                .collect(Collectors.toList());
    }

    private BoostResponse mapToBoostResponse(ProfileBoost boost) {
        BoostResponse res = new BoostResponse();
        res.setId(boost.getId());
        res.setBoostType(boost.getBoostType());
        res.setDurationHours(boost.getDurationHours());
        res.setStartTime(boost.getStartTime());
        res.setEndTime(boost.getEndTime());
        res.setActive(boost.isActive());
        return res;
    }
}
