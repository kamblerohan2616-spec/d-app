package com.amoria.service;

import com.amoria.dto.response.UserProfileResponse;
import com.amoria.entity.Favorite;
import com.amoria.entity.User;
import com.amoria.entity.enums.UserStatus;
import com.amoria.exception.BadRequestException;
import com.amoria.exception.ForbiddenException;
import com.amoria.exception.ResourceNotFoundException;
import com.amoria.repository.BlockRepository;
import com.amoria.repository.FavoriteRepository;
import com.amoria.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class FavoriteService {

    private final FavoriteRepository favoriteRepository;
    private final UserRepository userRepository;
    private final BlockRepository blockRepository;
    private final UserProfileService userProfileService;

    public FavoriteService(FavoriteRepository favoriteRepository,
                           UserRepository userRepository,
                           BlockRepository blockRepository,
                           UserProfileService userProfileService) {
        this.favoriteRepository = favoriteRepository;
        this.userRepository = userRepository;
        this.blockRepository = blockRepository;
        this.userProfileService = userProfileService;
    }

    @Transactional
    public void addFavorite(Long userId, Long targetUserId) {
        if (userId.equals(targetUserId)) {
            throw new BadRequestException("You cannot favorite your own profile.");
        }

        User targetUser = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found"));

        if (Boolean.TRUE.equals(targetUser.isDeleted()) || targetUser.getStatus() == UserStatus.BANNED) {
            throw new ResourceNotFoundException("Member is unavailable.");
        }

        if (blockRepository.isBlocked(userId, targetUserId)) {
            throw new ForbiddenException("Cannot favorite a blocked member.");
        }

        if (!favoriteRepository.existsByUserIdAndFavoritedUserId(userId, targetUserId)) {
            Favorite favorite = new Favorite(userId, targetUserId);
            favoriteRepository.save(favorite);
        }
    }

    @Transactional
    public void removeFavorite(Long userId, Long targetUserId) {
        favoriteRepository.deleteByUserIdAndFavoritedUserId(userId, targetUserId);
    }

    @Transactional(readOnly = true)
    public boolean isFavorite(Long userId, Long targetUserId) {
        if (userId == null || targetUserId == null) return false;
        return favoriteRepository.existsByUserIdAndFavoritedUserId(userId, targetUserId);
    }

    @Transactional(readOnly = true)
    public Page<UserProfileResponse> getFavorites(Long userId, Pageable pageable) {
        Page<Favorite> favorites = favoriteRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable);
        List<UserProfileResponse> list = new ArrayList<>();

        for (Favorite fav : favorites.getContent()) {
            try {
                UserProfileResponse profile = userProfileService.getProfile(userId, fav.getFavoritedUserId());
                list.add(profile);
            } catch (Exception ignored) {
                // If user was deleted or blocked since favorited, skip gracefully
            }
        }

        return new PageImpl<>(list, pageable, favorites.getTotalElements());
    }
}