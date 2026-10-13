package com.letsmeet.service;

import com.letsmeet.dto.request.ReportRequest;
import com.letsmeet.dto.request.VerificationSubmitRequest;
import com.letsmeet.entity.*;
import com.letsmeet.entity.enums.ReportCategory;
import com.letsmeet.entity.enums.UserStatus;
import com.letsmeet.entity.enums.VerificationStatus;
import com.letsmeet.exception.BadRequestException;
import com.letsmeet.repository.*;
import com.letsmeet.service.verification.IdentityVerificationProvider;
import com.letsmeet.service.verification.VerificationProviderResult;
import org.junit.jupiter.api.BeforeEach;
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
public class SafetyServiceTest {

    @Mock
    private BlockRepository blockRepository;
    @Mock
    private ReportRepository reportRepository;
    @Mock
    private UserVerificationRepository verificationRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private UserProfileRepository profileRepository;
    @Mock
    private MatchRepository matchRepository;
    @Mock
    private AuditLogRepository auditLogRepository;
    @Mock
    private IdentityVerificationProvider verificationProvider;

    @InjectMocks
    private SafetyService safetyService;

    private User userA;
    private User userB;

    @BeforeEach
    void setUp() {
        userA = new User("userA@letsmeet.test", "hashA");
        userA.setId(1L);
        userA.setStatus(UserStatus.ACTIVE);

        userB = new User("userB@letsmeet.test", "hashB");
        userB.setId(2L);
        userB.setStatus(UserStatus.ACTIVE);
    }

    @Test
    void blockUser_Success() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(userA));
        when(userRepository.findById(2L)).thenReturn(Optional.of(userB));
        when(blockRepository.isBlocked(1L, 2L)).thenReturn(false);
        when(matchRepository.findBetweenUsers(1L, 2L)).thenReturn(Optional.empty());

        safetyService.blockUser(1L, 2L, "Incompatible communication");

        verify(blockRepository, times(1)).save(any(Block.class));
        verify(auditLogRepository, times(1)).save(any(AuditLog.class));
    }

    @Test
    void blockUser_SelfBlock_ThrowsBadRequest() {
        assertThrows(BadRequestException.class, () -> safetyService.blockUser(1L, 1L, "Cannot block self"));
    }

    @Test
    void reportUser_Success() {
        ReportRequest req = new ReportRequest();
        req.setReportedUserId(2L);
        req.setCategory(ReportCategory.HARASSMENT);
        req.setReason("Used disrespectful language");

        when(userRepository.findById(1L)).thenReturn(Optional.of(userA));
        when(userRepository.findById(2L)).thenReturn(Optional.of(userB));

        safetyService.reportUser(1L, req);

        verify(reportRepository, times(1)).save(any(Report.class));
        verify(auditLogRepository, times(1)).save(any(AuditLog.class));
    }

    @Test
    void submitVerification_Success_RemainsPendingWithoutFakeLiveness() {
        VerificationSubmitRequest req = new VerificationSubmitRequest("PASSPORT", "https://storage.letsmeet.com/docs/passport_123.jpg");

        when(userRepository.findById(1L)).thenReturn(Optional.of(userA));
        when(verificationProvider.verifyDocument(any(), any()))
                .thenReturn(VerificationProviderResult.manualReview("Queued for review"));
        when(verificationProvider.getProviderName()).thenReturn("MANUAL");

        safetyService.submitVerification(1L, req);

        verify(verificationRepository, times(1)).save(argThat(uv ->
                uv.getStatus() == VerificationStatus.PENDING &&
                "MANUAL".equals(uv.getProviderName()) &&
                uv.getSelfieLivenessScore() == null
        ));
        verify(userRepository, times(1)).save(userA);
        verify(auditLogRepository, times(1)).save(any(AuditLog.class));
    }

    @Test
    void submitVerification_AlreadyVerified_ThrowsBadRequest() {
        userA.setVerified(true);
        when(userRepository.findById(1L)).thenReturn(Optional.of(userA));

        VerificationSubmitRequest req = new VerificationSubmitRequest("PASSPORT", "doc_123");
        assertThrows(BadRequestException.class, () -> safetyService.submitVerification(1L, req));
    }
}
