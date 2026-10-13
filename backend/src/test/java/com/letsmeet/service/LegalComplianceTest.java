package com.letsmeet.service;

import com.letsmeet.dto.request.ConsentRecordRequest;
import com.letsmeet.dto.request.GrievanceSubmitRequest;
import com.letsmeet.dto.request.PrivacyRequestSubmitDto;
import com.letsmeet.dto.response.GrievanceTicketResponse;
import com.letsmeet.dto.response.PrivacyRequestResponse;
import com.letsmeet.entity.GrievanceTicket;
import com.letsmeet.entity.PrivacyRequest;
import com.letsmeet.entity.User;
import com.letsmeet.entity.UserConsent;
import com.letsmeet.repository.GrievanceTicketRepository;
import com.letsmeet.repository.PrivacyRequestRepository;
import com.letsmeet.repository.UserConsentRepository;
import com.letsmeet.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Captor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class LegalComplianceTest {

    @Mock
    private UserConsentRepository userConsentRepository;

    @Mock
    private GrievanceTicketRepository grievanceTicketRepository;

    @Mock
    private PrivacyRequestRepository privacyRequestRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private LegalService legalService;

    @Captor
    private ArgumentCaptor<GrievanceTicket> grievanceCaptor;

    @Captor
    private ArgumentCaptor<UserConsent> consentCaptor;

    @Captor
    private ArgumentCaptor<PrivacyRequest> privacyRequestCaptor;

    private User sampleUser;

    @BeforeEach
    void setUp() {
        sampleUser = new User("member@letsmeet.tech", "hash");
        sampleUser.setId(10L);
    }

    @Test
    @DisplayName("Grievance submission generates immediate statutory Rule 3(2) acknowledgment")
    void submitGrievance_SetsAcknowledgedStatusAndTimestamp() {
        GrievanceSubmitRequest req = new GrievanceSubmitRequest();
        req.setComplainantName("Rohan Kamble");
        req.setComplainantEmail("rohan@letsmeet.tech");
        req.setCategory("HARASSMENT");
        req.setSubject("Unsolicited abusive message");
        req.setDescription("Received offensive language violating community guidelines in chat.");

        when(userRepository.findById(10L)).thenReturn(Optional.of(sampleUser));
        when(grievanceTicketRepository.save(any(GrievanceTicket.class))).thenAnswer(inv -> inv.getArgument(0));

        GrievanceTicketResponse response = legalService.submitGrievance(10L, req);

        assertThat(response).isNotNull();
        assertThat(response.getTicketNumber()).startsWith("GRV-");
        assertThat(response.getStatus()).isEqualTo("ACKNOWLEDGED");
        assertThat(response.getAcknowledgedAt()).isNotNull();
        assertThat(response.getStatutorySlaMessage()).contains("Rule 3(2) IT Rules 2021");

        verify(grievanceTicketRepository).save(grievanceCaptor.capture());
        GrievanceTicket captured = grievanceCaptor.getValue();
        assertThat(captured.getComplainantEmail()).isEqualTo("rohan@letsmeet.tech");
        assertThat(captured.getUser()).isEqualTo(sampleUser);
    }

    @Test
    @DisplayName("Record consent updates user snapshot and persists auditable consent record")
    void recordConsent_SavesAuditRecordAndUpdatesUser() {
        ConsentRecordRequest req = new ConsentRecordRequest("TERMS_OF_USE", "1.0.0", true);

        when(userRepository.findById(10L)).thenReturn(Optional.of(sampleUser));
        when(userConsentRepository.save(any(UserConsent.class))).thenAnswer(inv -> inv.getArgument(0));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        legalService.recordConsent(10L, req, "187.126.125.36", "Mozilla/5.0");

        verify(userConsentRepository).save(consentCaptor.capture());
        UserConsent capturedConsent = consentCaptor.getValue();
        assertThat(capturedConsent.getPolicyType()).isEqualTo("TERMS_OF_USE");
        assertThat(capturedConsent.getPolicyVersion()).isEqualTo("1.0.0");
        assertThat(capturedConsent.getIsConsented()).isTrue();
        assertThat(capturedConsent.getIpAddress()).isEqualTo("187.126.125.36");

        assertThat(sampleUser.getTermsAcceptedAt()).isNotNull();
    }

    @Test
    @DisplayName("Submit DPDP Act privacy request creates PENDING request with reference number")
    void submitPrivacyRequest_CreatesRecord() {
        PrivacyRequestSubmitDto req = new PrivacyRequestSubmitDto();
        req.setEmail("rohan@letsmeet.tech");
        req.setRequestType("ERASURE");
        req.setDetails("Please delete all my uploaded profile data per DPDP Act Section 12.");

        when(userRepository.findById(10L)).thenReturn(Optional.of(sampleUser));
        when(privacyRequestRepository.save(any(PrivacyRequest.class))).thenAnswer(inv -> inv.getArgument(0));

        PrivacyRequestResponse response = legalService.submitPrivacyRequest(10L, req);

        assertThat(response).isNotNull();
        assertThat(response.getRequestNumber()).startsWith("DPR-");
        assertThat(response.getStatus()).isEqualTo("PENDING");
        assertThat(response.getRequestType()).isEqualTo("ERASURE");

        verify(privacyRequestRepository).save(privacyRequestCaptor.capture());
        PrivacyRequest captured = privacyRequestCaptor.getValue();
        assertThat(captured.getEmail()).isEqualTo("rohan@letsmeet.tech");
    }
}
