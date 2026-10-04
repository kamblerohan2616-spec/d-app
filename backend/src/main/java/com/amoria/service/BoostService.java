package com.amoria.service;

import com.amoria.dto.request.BoostRequest;
import com.amoria.dto.response.BoostResponse;
import com.amoria.entity.ProfileBoost;
import com.amoria.entity.User;
import com.amoria.exception.ResourceNotFoundException;
import com.amoria.repository.ProfileBoostRepository;
import com.amoria.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class BoostService {

    private final ProfileBoostRepository boostRepository;
    private final UserRepository userRepository;

    public BoostService(ProfileBoostRepository boostRepository, UserRepository userRepository) {
        this.boostRepository = boostRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public BoostResponse applyBoost(Long userId, BoostRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        int hours = request.getDurationHours() > 0 ? request.getDurationHours() : 24;
        String type = request.getBoostType() != null ? request.getBoostType() : "STANDARD";

        ProfileBoost boost = new ProfileBoost(user, type, hours);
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
