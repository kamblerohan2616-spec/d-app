package com.letsmeet.service;

import com.letsmeet.entity.Notification;
import com.letsmeet.entity.PhotoAccessRequest;
import com.letsmeet.entity.User;
import com.letsmeet.entity.enums.UserStatus;
import com.letsmeet.exception.BadRequestException;
import com.letsmeet.exception.ForbiddenException;
import com.letsmeet.exception.ResourceNotFoundException;
import com.letsmeet.repository.BlockRepository;
import com.letsmeet.repository.NotificationRepository;
import com.letsmeet.repository.PhotoAccessRequestRepository;
import com.letsmeet.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class PhotoAccessService {

    private final PhotoAccessRequestRepository photoAccessRequestRepository;
    private final UserRepository userRepository;
    private final BlockRepository blockRepository;
    private final NotificationRepository notificationRepository;

    public PhotoAccessService(PhotoAccessRequestRepository photoAccessRequestRepository,
                              UserRepository userRepository,
                              BlockRepository blockRepository,
                              NotificationRepository notificationRepository) {
        this.photoAccessRequestRepository = photoAccessRequestRepository;
        this.userRepository = userRepository;
        this.blockRepository = blockRepository;
        this.notificationRepository = notificationRepository;
    }

    private User validateActiveUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found"));
        if (Boolean.TRUE.equals(user.isDeleted()) || user.getStatus() == UserStatus.BANNED || user.getStatus() == UserStatus.SUSPENDED) {
            throw new ForbiddenException("Account is not active.");
        }
        return user;
    }

    @Transactional
    public PhotoAccessRequest requestAccess(Long requesterId, Long ownerId) {
        if (requesterId.equals(ownerId)) {
            throw new BadRequestException("You own this gallery.");
        }

        validateActiveUser(requesterId);
        User owner = validateActiveUser(ownerId);

        if (blockRepository.isBlocked(requesterId, ownerId) || blockRepository.isBlocked(ownerId, requesterId)) {
            throw new ForbiddenException("Cannot request photo access.");
        }

        PhotoAccessRequest request = photoAccessRequestRepository.findByRequesterIdAndOwnerId(requesterId, ownerId)
                .orElseGet(() -> new PhotoAccessRequest(requesterId, ownerId));

        request.setStatus("PENDING");
        request.setRespondedAt(null);
        PhotoAccessRequest saved = photoAccessRequestRepository.save(request);

        // Notify gallery owner
        Notification notification = new Notification();
        notification.setUser(owner);
        notification.setType("PHOTO_REQUEST");
        notification.setTitle("Private Photo Request");
        notification.setMessage("A member has requested access to view your private gallery.");
        notification.setLink("/profile");
        notification.setRead(false);
        notificationRepository.save(notification);

        return saved;
    }

    @Transactional
    public PhotoAccessRequest respondToRequest(Long ownerId, Long requestId, String status) {
        validateActiveUser(ownerId);

        PhotoAccessRequest request = photoAccessRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found"));

        if (!request.getOwnerId().equals(ownerId)) {
            throw new ForbiddenException("Unauthorized to modify this photo request.");
        }

        String normalizedStatus = status.trim().toUpperCase();
        if (!normalizedStatus.equals("APPROVED") && !normalizedStatus.equals("REJECTED") && !normalizedStatus.equals("REVOKED")) {
            throw new BadRequestException("Invalid status: must be APPROVED, REJECTED, or REVOKED");
        }

        request.setStatus(normalizedStatus);
        request.setRespondedAt(LocalDateTime.now());
        PhotoAccessRequest updated = photoAccessRequestRepository.save(request);

        // Notify requester
        userRepository.findById(request.getRequesterId()).ifPresent(reqUser -> {
            Notification notification = new Notification();
            notification.setUser(reqUser);
            notification.setType("PHOTO_STATUS");
            notification.setTitle("Private Photo Request " + normalizedStatus);
            notification.setMessage("Your request to view private gallery was " + normalizedStatus.toLowerCase() + ".");
            notification.setLink("/profile/" + ownerId);
            notification.setRead(false);
            notificationRepository.save(notification);
        });

        return updated;
    }

    @Transactional(readOnly = true)
    public boolean hasApprovedAccess(Long requesterId, Long ownerId) {
        if (requesterId == null || ownerId == null) return false;
        if (requesterId.equals(ownerId)) return true;

        if (blockRepository.isBlocked(requesterId, ownerId) || blockRepository.isBlocked(ownerId, requesterId)) {
            return false;
        }

        User requester = userRepository.findById(requesterId).orElse(null);
        if (requester == null || Boolean.TRUE.equals(requester.isDeleted()) ||
                requester.getStatus() == UserStatus.BANNED || requester.getStatus() == UserStatus.SUSPENDED) {
            return false;
        }

        User owner = userRepository.findById(ownerId).orElse(null);
        if (owner == null || Boolean.TRUE.equals(owner.isDeleted()) ||
                owner.getStatus() == UserStatus.BANNED || owner.getStatus() == UserStatus.SUSPENDED) {
            return false;
        }

        return photoAccessRequestRepository.existsByRequesterIdAndOwnerIdAndStatus(requesterId, ownerId, "APPROVED");
    }

    @Transactional(readOnly = true)
    public List<PhotoAccessRequest> getReceivedRequests(Long ownerId) {
        validateActiveUser(ownerId);
        return photoAccessRequestRepository.findByOwnerIdOrderByCreatedAtDesc(ownerId);
    }

    @Transactional(readOnly = true)
    public List<PhotoAccessRequest> getSentRequests(Long requesterId) {
        validateActiveUser(requesterId);
        return photoAccessRequestRepository.findByRequesterIdOrderByCreatedAtDesc(requesterId);
    }
}