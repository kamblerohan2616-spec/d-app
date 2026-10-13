package com.letsmeet.service;

import com.letsmeet.entity.Favorite;
import com.letsmeet.entity.User;
import com.letsmeet.entity.enums.UserStatus;
import com.letsmeet.exception.BadRequestException;
import com.letsmeet.exception.ForbiddenException;
import com.letsmeet.repository.BlockRepository;
import com.letsmeet.repository.FavoriteRepository;
import com.letsmeet.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class FavoriteServiceTest {

    @Mock
    private FavoriteRepository favoriteRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private BlockRepository blockRepository;

    @Mock
    private UserProfileService userProfileService;

    @InjectMocks
    private FavoriteService favoriteService;

    private User targetUser;

    @BeforeEach
    void setUp() {
        targetUser = new User("target@letsmeet.test", "hash");
        targetUser.setId(20L);
        targetUser.setStatus(UserStatus.ACTIVE);
    }

    @Test
    @DisplayName("Self-favoriting must throw BadRequestException")
    void addFavorite_SelfFavoriting_ThrowsBadRequest() {
        assertThrows(BadRequestException.class, () -> favoriteService.addFavorite(10L, 10L));
        verify(favoriteRepository, never()).save(any());
    }

    @Test
    @DisplayName("Favoriting blocked member must throw ForbiddenException")
    void addFavorite_BlockedMember_ThrowsForbidden() {
        when(userRepository.findById(20L)).thenReturn(Optional.of(targetUser));
        when(blockRepository.isBlocked(10L, 20L)).thenReturn(true);

        assertThrows(ForbiddenException.class, () -> favoriteService.addFavorite(10L, 20L));
        verify(favoriteRepository, never()).save(any());
    }

    @Test
    @DisplayName("Valid favorite is successfully persisted")
    void addFavorite_Valid_Success() {
        when(userRepository.findById(20L)).thenReturn(Optional.of(targetUser));
        when(blockRepository.isBlocked(10L, 20L)).thenReturn(false);
        when(favoriteRepository.existsByUserIdAndFavoritedUserId(10L, 20L)).thenReturn(false);

        favoriteService.addFavorite(10L, 20L);

        verify(favoriteRepository, times(1)).save(any(Favorite.class));
    }

    @Test
    @DisplayName("Remove favorite calls deleteByUserIdAndFavoritedUserId")
    void removeFavorite_Success() {
        favoriteService.removeFavorite(10L, 20L);
        verify(favoriteRepository, times(1)).deleteByUserIdAndFavoritedUserId(10L, 20L);
    }
}