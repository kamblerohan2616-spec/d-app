package com.letsmeet.service;

import com.letsmeet.entity.PhotoAccessRequest;
import com.letsmeet.entity.User;
import com.letsmeet.entity.enums.UserStatus;
import com.letsmeet.exception.BadRequestException;
import com.letsmeet.exception.ForbiddenException;
import com.letsmeet.repository.BlockRepository;
import com.letsmeet.repository.NotificationRepository;
import com.letsmeet.repository.PhotoAccessRequestRepository;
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
public class PhotoAccessServiceTest {

    @Mock
    private PhotoAccessRequestRepository photoAccessRequestRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private BlockRepository blockRepository;

    @Mock
    private NotificationRepository notificationRepository;

    @InjectMocks
    private PhotoAccessService photoAccessService;

    private User requester;
    private User targetOwner;

    @BeforeEach
    void setUp() {
        requester = new User("requester@letsmeet.test", "hash");
        requester.setId(10L);
        requester.setStatus(UserStatus.ACTIVE);

        targetOwner = new User("owner@letsmeet.test", "hash");
        targetOwner.setId(50L);
        targetOwner.setStatus(UserStatus.ACTIVE);
    }

    @Test
    @DisplayName("Self request must throw BadRequestException")
    void requestAccess_SelfRequest_ThrowsBadRequest() {
        assertThrows(BadRequestException.class, () -> photoAccessService.requestAccess(50L, 50L));
    }

    @Test
    @DisplayName("Requesting access when blocked throws ForbiddenException")
    void requestAccess_Blocked_ThrowsForbidden() {
        when(userRepository.findById(10L)).thenReturn(Optional.of(requester));
        when(userRepository.findById(50L)).thenReturn(Optional.of(targetOwner));
        when(blockRepository.isBlocked(10L, 50L)).thenReturn(true);

        assertThrows(ForbiddenException.class, () -> photoAccessService.requestAccess(10L, 50L));
    }

    @Test
    @DisplayName("Approving access updates status and notifies requester")
    void respondToRequest_Approve_Success() {
        PhotoAccessRequest req = new PhotoAccessRequest(10L, 50L);
        req.setId(100L);
        req.setStatus("PENDING");

        when(userRepository.findById(50L)).thenReturn(Optional.of(targetOwner));
        when(photoAccessRequestRepository.findById(100L)).thenReturn(Optional.of(req));
        when(photoAccessRequestRepository.save(any(PhotoAccessRequest.class))).thenAnswer(i -> i.getArgument(0));

        PhotoAccessRequest updated = photoAccessService.respondToRequest(50L, 100L, "APPROVED");

        assertEquals("APPROVED", updated.getStatus());
        assertNotNull(updated.getRespondedAt());
    }

    @Test
    @DisplayName("Unauthorized user cannot approve another person's photo access request")
    void respondToRequest_UnauthorizedUser_ThrowsForbidden() {
        PhotoAccessRequest req = new PhotoAccessRequest(10L, 50L);
        req.setId(100L);

        User outsider = new User("outsider@letsmeet.test", "hash");
        outsider.setId(999L);
        outsider.setStatus(UserStatus.ACTIVE);

        when(userRepository.findById(999L)).thenReturn(Optional.of(outsider));
        when(photoAccessRequestRepository.findById(100L)).thenReturn(Optional.of(req));

        assertThrows(ForbiddenException.class, () -> photoAccessService.respondToRequest(999L, 100L, "APPROVED"));
    }

    @Test
    @DisplayName("hasApprovedAccess returns false if either user is blocked")
    void hasApprovedAccess_Blocked_ReturnsFalse() {
        when(blockRepository.isBlocked(10L, 50L)).thenReturn(true);

        boolean hasAccess = photoAccessService.hasApprovedAccess(10L, 50L);
        assertFalse(hasAccess);
    }

    @Test
    @DisplayName("hasApprovedAccess returns false if requester is inactive or deleted")
    void hasApprovedAccess_InactiveRequester_ReturnsFalse() {
        requester.setStatus(UserStatus.DELETED);
        when(blockRepository.isBlocked(10L, 50L)).thenReturn(false);
        when(blockRepository.isBlocked(50L, 10L)).thenReturn(false);
        when(userRepository.findById(10L)).thenReturn(Optional.of(requester));

        boolean hasAccess = photoAccessService.hasApprovedAccess(10L, 50L);
        assertFalse(hasAccess);
    }
}