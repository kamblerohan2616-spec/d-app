package com.letsmeet.service;

import com.letsmeet.dto.request.ConsentRecordRequest;
import com.letsmeet.dto.request.GrievanceSubmitRequest;
import com.letsmeet.dto.request.PrivacyRequestSubmitDto;
import com.letsmeet.dto.response.GrievanceTicketResponse;
import com.letsmeet.dto.response.LegalMetadataResponse;
import com.letsmeet.dto.response.PrivacyRequestResponse;
import com.letsmeet.entity.GrievanceTicket;
import com.letsmeet.entity.PrivacyRequest;
import com.letsmeet.entity.User;
import com.letsmeet.entity.UserConsent;
import com.letsmeet.exception.ResourceNotFoundException;
import com.letsmeet.repository.GrievanceTicketRepository;
import com.letsmeet.repository.PrivacyRequestRepository;
import com.letsmeet.repository.UserConsentRepository;
import com.letsmeet.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class LegalService {

    private static final Logger log = LoggerFactory.getLogger(LegalService.class);

    private final UserConsentRepository userConsentRepository;
    private final GrievanceTicketRepository grievanceTicketRepository;
    private final PrivacyRequestRepository privacyRequestRepository;
    private final UserRepository userRepository;

    @Value("${app.legal.operator-name:[Client Legal Entity Name Pending]}")
    private String operatorLegalName;

    @Value("${app.legal.operator-trade-name:Let's Meet}")
    private String operatorTradeName;

    @Value("${app.legal.registered-address:[Registered Business Address, India - Pending Client Provision]}")
    private String registeredAddress;

    @Value("${app.legal.support-email:support@letsmeet.tech}")
    private String supportEmail;

    @Value("${app.legal.grievance-officer-name:[Grievance Officer Name - Pending Client Designation]}")
    private String grievanceOfficerName;

    @Value("${app.legal.grievance-email:grievance@letsmeet.tech}")
    private String grievanceEmail;

    @Value("${app.legal.privacy-contact-email:privacy@letsmeet.tech}")
    private String privacyContactEmail;

    @Value("${app.legal.jurisdiction:Mumbai, Maharashtra, India}")
    private String jurisdiction;

    @Value("${app.legal.policy-version:1.0.0}")
    private String policyVersion;

    @Value("${app.legal.effective-date:2026-10-13}")
    private String effectiveDate;

    public LegalService(UserConsentRepository userConsentRepository,
                        GrievanceTicketRepository grievanceTicketRepository,
                        PrivacyRequestRepository privacyRequestRepository,
                        UserRepository userRepository) {
        this.userConsentRepository = userConsentRepository;
        this.grievanceTicketRepository = grievanceTicketRepository;
        this.privacyRequestRepository = privacyRequestRepository;
        this.userRepository = userRepository;
    }

    public LegalMetadataResponse getLegalMetadata() {
        return new LegalMetadataResponse(
                operatorLegalName,
                operatorTradeName,
                registeredAddress,
                supportEmail,
                grievanceOfficerName,
                grievanceEmail,
                privacyContactEmail,
                jurisdiction,
                policyVersion,
                effectiveDate
        );
    }

    @Transactional
    public void recordConsent(Long userId, ConsentRecordRequest request, String ipAddress, String userAgent) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found"));

        String version = (request.getPolicyVersion() != null && !request.getPolicyVersion().isBlank())
                ? request.getPolicyVersion() : this.policyVersion;

        UserConsent consent = new UserConsent(
                user,
                request.getPolicyType(),
                version,
                request.getIsConsented(),
                ipAddress,
                userAgent
        );
        userConsentRepository.save(consent);

        // Update user snapshot
        user.setPolicyVersion(version);
        if ("TERMS_OF_USE".equalsIgnoreCase(request.getPolicyType()) || "TERMS".equalsIgnoreCase(request.getPolicyType())) {
            user.setTermsAcceptedAt(LocalDateTime.now());
        }
        if ("PRIVACY_POLICY".equalsIgnoreCase(request.getPolicyType()) || "PRIVACY".equalsIgnoreCase(request.getPolicyType())) {
            user.setPrivacyAcceptedAt(LocalDateTime.now());
        }
        userRepository.save(user);

        log.info("Recorded consent for user {} for policy {} version {}", userId, request.getPolicyType(), version);
    }

    @Transactional
    public void recordRegistrationConsents(User user, String ipAddress, String userAgent) {
        recordRegistrationConsents(user, ipAddress, userAgent, true, true, true, false);
    }

    @Transactional
    public void recordRegistrationConsents(User user, String ipAddress, String userAgent,
                                           boolean termsAccepted, boolean privacyAccepted,
                                           boolean ageConfirmed, Boolean marketingConsent) {
        LocalDateTime now = LocalDateTime.now();
        user.setPolicyVersion(this.policyVersion);
        if (termsAccepted) {
            user.setTermsAcceptedAt(now);
            userConsentRepository.save(new UserConsent(user, "TERMS_OF_USE", this.policyVersion, true, ipAddress, userAgent));
        }
        if (privacyAccepted) {
            user.setPrivacyAcceptedAt(now);
            userConsentRepository.save(new UserConsent(user, "PRIVACY_POLICY", this.policyVersion, true, ipAddress, userAgent));
        }
        if (ageConfirmed) {
            userConsentRepository.save(new UserConsent(user, "AGE_CONFIRMATION", this.policyVersion, true, ipAddress, userAgent));
        }
        if (Boolean.TRUE.equals(marketingConsent)) {
            userConsentRepository.save(new UserConsent(user, "MARKETING_COMMUNICATIONS", this.policyVersion, true, ipAddress, userAgent));
        }
        userConsentRepository.save(new UserConsent(user, "COMMUNITY_GUIDELINES", this.policyVersion, true, ipAddress, userAgent));
        userRepository.save(user);
        log.info("Recorded individual affirmative legal consents for user {}", user.getId());
    }

    @Transactional
    public GrievanceTicketResponse submitGrievance(Long userId, GrievanceSubmitRequest request) {
        GrievanceTicket ticket = new GrievanceTicket();
        String ticketNumber = "GRV-" + LocalDateTime.now().getYear() + "-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        ticket.setTicketNumber(ticketNumber);

        if (userId != null) {
            userRepository.findById(userId).ifPresent(ticket::setUser);
        }

        ticket.setComplainantName(request.getComplainantName().trim());
        ticket.setComplainantEmail(request.getComplainantEmail().trim().toLowerCase());
        ticket.setComplainantPhone(request.getComplainantPhone());
        ticket.setCategory(request.getCategory().trim().toUpperCase());
        ticket.setSubject(request.getSubject().trim());
        ticket.setDescription(request.getDescription().trim());

        if (request.getReportedUserId() != null) {
            userRepository.findById(request.getReportedUserId()).ifPresent(ticket::setReportedUser);
        }

        // Rule 3(2) IT Rules 2021: Statutory requirement to acknowledge within 24 hours.
        // We set acknowledgement timestamp immediately on receipt creation.
        LocalDateTime now = LocalDateTime.now();
        ticket.setStatus("ACKNOWLEDGED");
        ticket.setAcknowledgedAt(now);

        GrievanceTicket saved = grievanceTicketRepository.save(ticket);
        log.info("Grievance ticket registered: {} for email {}", ticketNumber, ticket.getComplainantEmail());

        return mapToGrievanceResponse(saved);
    }

    @Transactional
    public PrivacyRequestResponse submitPrivacyRequest(Long userId, PrivacyRequestSubmitDto request) {
        PrivacyRequest pr = new PrivacyRequest();
        String requestNumber = "DPR-" + LocalDateTime.now().getYear() + "-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        pr.setRequestNumber(requestNumber);

        if (userId != null) {
            userRepository.findById(userId).ifPresent(pr::setUser);
        }

        pr.setEmail(request.getEmail().trim().toLowerCase());
        pr.setRequestType(request.getRequestType().trim().toUpperCase());
        pr.setDetails(request.getDetails());
        pr.setStatus("PENDING");

        PrivacyRequest saved = privacyRequestRepository.save(pr);
        log.info("Data Principal Privacy request created: {} for {}", requestNumber, pr.getEmail());

        return mapToPrivacyResponse(saved);
    }

    public List<UserConsent> getUserConsents(Long userId) {
        return userConsentRepository.findByUserIdOrderByConsentedAtDesc(userId);
    }

    public Page<GrievanceTicketResponse> getAdminGrievances(String status, Pageable pageable) {
        if (status != null && !status.isBlank()) {
            return grievanceTicketRepository.findByStatusOrderByCreatedAtDesc(status.toUpperCase(), pageable)
                    .map(this::mapToGrievanceResponse);
        }
        return grievanceTicketRepository.findAll(pageable).map(this::mapToGrievanceResponse);
    }

    @Transactional
    public GrievanceTicketResponse resolveGrievance(String ticketNumber, String resolutionSummary, String status) {
        GrievanceTicket ticket = grievanceTicketRepository.findByTicketNumber(ticketNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Grievance ticket not found: " + ticketNumber));

        ticket.setStatus(status != null ? status.toUpperCase() : "RESOLVED");
        ticket.setResolvedAt(LocalDateTime.now());
        ticket.setResolutionSummary(resolutionSummary);

        GrievanceTicket saved = grievanceTicketRepository.save(ticket);
        log.info("Grievance ticket {} resolved with status {}", ticketNumber, ticket.getStatus());
        return mapToGrievanceResponse(saved);
    }

    public Page<PrivacyRequestResponse> getAdminPrivacyRequests(String status, Pageable pageable) {
        if (status != null && !status.isBlank()) {
            return privacyRequestRepository.findByStatusOrderByCreatedAtDesc(status.toUpperCase(), pageable)
                    .map(this::mapToPrivacyResponse);
        }
        return privacyRequestRepository.findAll(pageable).map(this::mapToPrivacyResponse);
    }

    @Transactional
    public PrivacyRequestResponse processPrivacyRequest(String requestNumber, String resolutionNotes, String status) {
        PrivacyRequest pr = privacyRequestRepository.findByRequestNumber(requestNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Privacy request not found: " + requestNumber));

        pr.setStatus(status != null ? status.toUpperCase() : "PROCESSED");
        pr.setProcessedAt(LocalDateTime.now());
        pr.setResolutionNotes(resolutionNotes);

        PrivacyRequest saved = privacyRequestRepository.save(pr);
        log.info("Privacy request {} updated to status {}", requestNumber, pr.getStatus());
        return mapToPrivacyResponse(saved);
    }

    private GrievanceTicketResponse mapToGrievanceResponse(GrievanceTicket t) {
        return new GrievanceTicketResponse(
                t.getTicketNumber(),
                t.getComplainantName(),
                t.getComplainantEmail(),
                t.getCategory(),
                t.getSubject(),
                t.getDescription(),
                t.getStatus(),
                t.getAcknowledgedAt(),
                t.getResolvedAt(),
                t.getResolutionSummary(),
                t.getCreatedAt()
        );
    }

    private PrivacyRequestResponse mapToPrivacyResponse(PrivacyRequest p) {
        return new PrivacyRequestResponse(
                p.getRequestNumber(),
                p.getEmail(),
                p.getRequestType(),
                p.getStatus(),
                p.getDetails(),
                p.getProcessedAt(),
                p.getResolutionNotes(),
                p.getCreatedAt()
        );
    }
}
