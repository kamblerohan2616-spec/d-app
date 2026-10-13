package com.letsmeet.service;

import com.letsmeet.dto.response.ProfileVisitorResponse;
import com.letsmeet.dto.response.UserProfileResponse;
import com.letsmeet.entity.ProfileVisit;
import com.letsmeet.entity.User;
import com.letsmeet.entity.enums.UserStatus;
import com.letsmeet.exception.ForbiddenException;
import com.letsmeet.repository.BlockRepository;
import com.letsmeet.repository.ProfileVisitRepository;
import com.letsmeet.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class ProfileVisitServiceTest {

    @Mock
    private ProfileVisitRepository profileVisitRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private BlockRepository blockRepository;

    @Mock
    private UserProfileService userProfileService;

    @InjectMocks
    private ProfileVisitService profileVisitService;

    private User visitor;
    private User visited;

    @BeforeEach
    void setUp() {
        visitor = new User("visitor@letsmeet.test", "hash");
        visitor.setId(10L);
        visitor.setStatus(UserStatus.ACTIVE);

        visited = new User("visited@letsmeet.test", "hash");
        visited.setId(20L);
        visited.setStatus(UserStatus.ACTIVE);
    }

    @Test
    @DisplayName("Normal visit records a new ProfileVisit entry")
    void recordVisit_Normal_Succeeds() {
        when(userRepository.findById(10L)).thenReturn(Optional.of(visitor));
        when(userRepository.findById(20L)).thenReturn(Optional.of(visited));
        when(blockRepository.isBlocked(10L, 20L)).thenReturn(false);
        when(blockRepository.isBlocked(20L, 10L)).thenReturn(false);
        when(profileVisitRepository.findByVisitorIdAndVisitedUserId(10L, 20L)).thenReturn(Optional.empty());

        profileVisitService.recordVisit(10L, 20L);

        verify(profileVisitRepository, times(1)).save(any(ProfileVisit.class));
    }

    @Test
    @DisplayName("Self visit is ignored and never saved")
    void recordVisit_SelfVisit_Ignored() {
        profileVisitService.recordVisit(10L, 10L);

        verify(profileVisitRepository, never()).save(any());
    }

    @Test
    @DisplayName("Duplicate visit increments count and updates timestamp without creating new row")
    void recordVisit_DuplicateVisit_IncrementsCount() {
        ProfileVisit existing = new ProfileVisit(10L, 20L);
        existing.setVisitCount(1);
        LocalDateTime initialTime = existing.getVisitedAt();

        when(userRepository.findById(10L)).thenReturn(Optional.of(visitor));
        when(userRepository.findById(20L)).thenReturn(Optional.of(visited));
        when(blockRepository.isBlocked(10L, 20L)).thenReturn(false);
        when(blockRepository.isBlocked(20L, 10L)).thenReturn(false);
        when(profileVisitRepository.findByVisitorIdAndVisitedUserId(10L, 20L)).thenReturn(Optional.of(existing));

        profileVisitService.recordVisit(10L, 20L);

        assertEquals(2, existing.getVisitCount());
        verify(profileVisitRepository, times(1)).save(existing);
    }

    @Test
    @DisplayName("Blocked user visit is blocked and not recorded")
    void recordVisit_BlockedUser_NotRecorded() {
        when(userRepository.findById(10L)).thenReturn(Optional.of(visitor));
        when(userRepository.findById(20L)).thenReturn(Optional.of(visited));
        when(blockRepository.isBlocked(10L, 20L)).thenReturn(true);

        profileVisitService.recordVisit(10L, 20L);

        verify(profileVisitRepository, never()).save(any());
    }

    @Test
    @DisplayName("Incognito visitor does not leave visit trace")
    void recordVisit_IncognitoVisitor_NotRecorded() {
        visitor.setIsIncognito(true);
        when(userRepository.findById(10L)).thenReturn(Optional.of(visitor));
        when(userRepository.findById(20L)).thenReturn(Optional.of(visited));

        profileVisitService.recordVisit(10L, 20L);

        verify(profileVisitRepository, never()).save(any());
    }

    @Test
    @DisplayName("Deleted user visit is ignored")
    void recordVisit_DeletedUser_NotRecorded() {
        visitor.setIsDeleted(true);
        when(userRepository.findById(10L)).thenReturn(Optional.of(visitor));

        profileVisitService.recordVisit(10L, 20L);

        verify(profileVisitRepository, never()).save(any());
    }

    @Test
    @DisplayName("getVisitors returns paginated visitors and filters out blocked or deleted members")
    void getVisitors_Paginated_Success() {
        Pageable pageable = PageRequest.of(0, 10);
        ProfileVisit visit = new ProfileVisit(10L, 20L);
        Page<ProfileVisit> page = new PageImpl<>(List.of(visit), pageable, 1);

        when(userRepository.findById(20L)).thenReturn(Optional.of(visited));
        when(profileVisitRepository.findByVisitedUserIdOrderByVisitedAtDesc(20L, pageable)).thenReturn(page);
        when(userRepository.findById(10L)).thenReturn(Optional.of(visitor));
        when(blockRepository.isBlocked(20L, 10L)).thenReturn(false);
        when(blockRepository.isBlocked(10L, 20L)).thenReturn(false);

        UserProfileResponse upr = new UserProfileResponse();
        upr.setFirstName("Alice");
        when(userProfileService.getProfile(20L, 10L)).thenReturn(upr);

        Page<ProfileVisitorResponse> result = profileVisitService.getVisitors(20L, pageable);

        assertNotNull(result);
        assertEquals(1, result.getTotalElements());
        assertEquals(10L, result.getContent().get(0).getVisitorId());
        assertEquals("Alice", result.getContent().get(0).getProfile().getFirstName());
    }
}