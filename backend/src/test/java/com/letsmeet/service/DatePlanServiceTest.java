package com.letsmeet.service;

import com.letsmeet.dto.request.DateFeedbackRequest;
import com.letsmeet.dto.request.ProposeDateRequest;
import com.letsmeet.dto.request.RespondDateRequest;
import com.letsmeet.dto.response.DatePlanResponse;
import com.letsmeet.entity.DatePlan;
import com.letsmeet.entity.Match;
import com.letsmeet.entity.User;
import com.letsmeet.entity.enums.UserStatus;
import com.letsmeet.exception.BadRequestException;
import com.letsmeet.exception.ForbiddenException;
import com.letsmeet.repository.BlockRepository;
import com.letsmeet.repository.DatePlanRepository;
import com.letsmeet.repository.MatchRepository;
import com.letsmeet.repository.NotificationRepository;
import com.letsmeet.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class DatePlanServiceTest {

    @Mock
    private DatePlanRepository datePlanRepository;

    @Mock
    private MatchRepository matchRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private BlockRepository blockRepository;

    @Mock
    private NotificationRepository notificationRepository;

    @InjectMocks
    private DatePlanService datePlanService;

    private User user1;
    private User user2;
    private Match match;

    @BeforeEach
    void setUp() {
        user1 = new User("alice@letsmeet.test", "hash");
        user1.setId(100L);
        user1.setStatus(UserStatus.ACTIVE);

        user2 = new User("bob@letsmeet.test", "hash");
        user2.setId(200L);
        user2.setStatus(UserStatus.ACTIVE);

        match = new Match(user1, user2, 85);
        match.setId(500L);
    }

    @Test
    @DisplayName("Non-participant cannot propose a date for a match")
    void proposeDate_NonParticipant_ThrowsForbidden() {
        ProposeDateRequest req = new ProposeDateRequest();
        req.setMatchId(500L);
        req.setProposedDate(LocalDate.now().plusDays(2));

        User nonParticipant = new User("stranger@letsmeet.test", "hash");
        nonParticipant.setId(999L);
        nonParticipant.setStatus(UserStatus.ACTIVE);

        when(userRepository.findById(999L)).thenReturn(Optional.of(nonParticipant));
        when(matchRepository.findById(500L)).thenReturn(Optional.of(match));

        assertThrows(ForbiddenException.class, () -> datePlanService.proposeDate(999L, req));
        verify(datePlanRepository, never()).save(any());
    }

    @Test
    @DisplayName("Proposing a date to a blocked member throws ForbiddenException")
    void proposeDate_BlockedPartner_ThrowsForbidden() {
        ProposeDateRequest req = new ProposeDateRequest();
        req.setMatchId(500L);
        req.setProposedDate(LocalDate.now().plusDays(2));

        when(userRepository.findById(100L)).thenReturn(Optional.of(user1));
        when(matchRepository.findById(500L)).thenReturn(Optional.of(match));
        when(blockRepository.isBlocked(100L, 200L)).thenReturn(true);

        assertThrows(ForbiddenException.class, () -> datePlanService.proposeDate(100L, req));
    }

    @Test
    @DisplayName("Valid date proposition succeeds and sets PENDING status")
    void proposeDate_Valid_Success() {
        ProposeDateRequest req = new ProposeDateRequest();
        req.setMatchId(500L);
        req.setProposedDate(LocalDate.now().plusDays(3));
        req.setProposedTime("19:00");
        req.setLocation("Cafe Central");
        req.setDateType("COFFEE");

        when(userRepository.findById(100L)).thenReturn(Optional.of(user1));
        when(matchRepository.findById(500L)).thenReturn(Optional.of(match));
        when(blockRepository.isBlocked(100L, 200L)).thenReturn(false);
        when(blockRepository.isBlocked(200L, 100L)).thenReturn(false);
        when(datePlanRepository.save(any(DatePlan.class))).thenAnswer(invocation -> {
            DatePlan p = invocation.getArgument(0);
            p.setId(1000L);
            return p;
        });

        DatePlanResponse resp = datePlanService.proposeDate(100L, req);

        assertNotNull(resp);
        assertEquals("PENDING", resp.getStatus());
        assertEquals("Cafe Central", resp.getLocation());
        verify(datePlanRepository, times(1)).save(any(DatePlan.class));
    }

    @Test
    @DisplayName("IDOR prevention: non-participant cannot view latest date for a match")
    void getLatestDateForMatch_NonParticipant_ThrowsForbidden() {
        User outsider = new User("eve@letsmeet.test", "hash");
        outsider.setId(999L);
        outsider.setStatus(UserStatus.ACTIVE);

        when(userRepository.findById(999L)).thenReturn(Optional.of(outsider));
        when(matchRepository.findById(500L)).thenReturn(Optional.of(match));

        assertThrows(ForbiddenException.class, () -> datePlanService.getLatestDateForMatch(999L, 500L));
    }

    @Test
    @DisplayName("State machine: cannot respond to an already CANCELLED date")
    void respondToDate_AlreadyCancelled_ThrowsBadRequest() {
        DatePlan plan = new DatePlan(500L, 100L, 200L, LocalDate.now().plusDays(2), "19:00", "Cafe", "COFFEE", null);
        plan.setId(1000L);
        plan.setStatus("CANCELLED");

        when(userRepository.findById(200L)).thenReturn(Optional.of(user2));
        when(datePlanRepository.findById(1000L)).thenReturn(Optional.of(plan));

        RespondDateRequest req = new RespondDateRequest();
        req.setStatus("ACCEPTED");

        assertThrows(BadRequestException.class, () -> datePlanService.respondToDate(200L, 1000L, req));
    }

    @Test
    @DisplayName("State machine: cannot respond to an already COMPLETED date")
    void respondToDate_AlreadyCompleted_ThrowsBadRequest() {
        DatePlan plan = new DatePlan(500L, 100L, 200L, LocalDate.now().minusDays(1), "19:00", "Cafe", "COFFEE", null);
        plan.setId(1000L);
        plan.setStatus("COMPLETED");

        when(userRepository.findById(200L)).thenReturn(Optional.of(user2));
        when(datePlanRepository.findById(1000L)).thenReturn(Optional.of(plan));

        RespondDateRequest req = new RespondDateRequest();
        req.setStatus("ACCEPTED");

        assertThrows(BadRequestException.class, () -> datePlanService.respondToDate(200L, 1000L, req));
    }

    @Test
    @DisplayName("State machine: reschedule request correctly sets RESCHEDULE_REQUESTED and stores counter suggestion")
    void respondToDate_Reschedule_SetsRescheduleRequested() {
        DatePlan plan = new DatePlan(500L, 100L, 200L, LocalDate.now().plusDays(2), "19:00", "Cafe", "COFFEE", null);
        plan.setId(1000L);
        plan.setStatus("PENDING");

        when(userRepository.findById(200L)).thenReturn(Optional.of(user2));
        when(datePlanRepository.findById(1000L)).thenReturn(Optional.of(plan));
        when(datePlanRepository.save(any(DatePlan.class))).thenAnswer(i -> i.getArgument(0));

        RespondDateRequest req = new RespondDateRequest();
        req.setStatus("RESCHEDULE");
        req.setCounterSuggestion("Can we meet at 20:00 instead?");

        DatePlanResponse resp = datePlanService.respondToDate(200L, 1000L, req);
        assertEquals("RESCHEDULE_REQUESTED", resp.getStatus());
        assertEquals("Can we meet at 20:00 instead?", resp.getCounterSuggestion());
    }

    @Test
    @DisplayName("State machine: cannot complete a date that is still PENDING")
    void completeDate_PendingDate_ThrowsBadRequest() {
        DatePlan plan = new DatePlan(500L, 100L, 200L, LocalDate.now().plusDays(2), "19:00", "Cafe", "COFFEE", null);
        plan.setId(1000L);
        plan.setStatus("PENDING");

        when(userRepository.findById(100L)).thenReturn(Optional.of(user1));
        when(datePlanRepository.findById(1000L)).thenReturn(Optional.of(plan));

        assertThrows(BadRequestException.class, () -> datePlanService.completeDate(100L, 1000L));
    }

    @Test
    @DisplayName("State machine: cannot complete a date that was CANCELLED")
    void completeDate_CancelledDate_ThrowsBadRequest() {
        DatePlan plan = new DatePlan(500L, 100L, 200L, LocalDate.now().plusDays(2), "19:00", "Cafe", "COFFEE", null);
        plan.setId(1000L);
        plan.setStatus("CANCELLED");

        when(userRepository.findById(100L)).thenReturn(Optional.of(user1));
        when(datePlanRepository.findById(1000L)).thenReturn(Optional.of(plan));

        assertThrows(BadRequestException.class, () -> datePlanService.completeDate(100L, 1000L));
    }

    @Test
    @DisplayName("State machine: completeDate on ACCEPTED date transitions to COMPLETED")
    void completeDate_AcceptedDate_TransitionsToCompleted() {
        DatePlan plan = new DatePlan(500L, 100L, 200L, LocalDate.now().plusDays(1), "19:00", "Cafe", "COFFEE", null);
        plan.setId(1000L);
        plan.setStatus("ACCEPTED");

        when(userRepository.findById(100L)).thenReturn(Optional.of(user1));
        when(datePlanRepository.findById(1000L)).thenReturn(Optional.of(plan));
        when(datePlanRepository.save(any(DatePlan.class))).thenAnswer(i -> i.getArgument(0));

        DatePlanResponse resp = datePlanService.completeDate(100L, 1000L);
        assertEquals("COMPLETED", resp.getStatus());
    }

    @Test
    @DisplayName("Reflection guard: cannot submit reflection on a date that is not COMPLETED")
    void submitFeedback_NotCompleted_ThrowsBadRequest() {
        DatePlan plan = new DatePlan(500L, 100L, 200L, LocalDate.now().plusDays(1), "19:00", "Bistro", "DINNER", null);
        plan.setId(1000L);
        plan.setStatus("ACCEPTED");

        when(userRepository.findById(100L)).thenReturn(Optional.of(user1));
        when(datePlanRepository.findById(1000L)).thenReturn(Optional.of(plan));

        DateFeedbackRequest feedbackReq = new DateFeedbackRequest();
        feedbackReq.setFeedback("WOULD_MEET_AGAIN");
        feedbackReq.setPrivateNotes("Wonderful conversation");

        assertThrows(BadRequestException.class, () -> datePlanService.submitFeedback(100L, 1000L, feedbackReq));
    }

    @Test
    @DisplayName("Feedback isolation: private feedback on COMPLETED date is only returned to the author")
    void submitFeedback_FeedbackIsolation() {
        DatePlan plan = new DatePlan(500L, 100L, 200L, LocalDate.now().minusDays(1), "19:00", "Bistro", "DINNER", null);
        plan.setId(1000L);
        plan.setStatus("COMPLETED");

        when(userRepository.findById(100L)).thenReturn(Optional.of(user1));
        when(datePlanRepository.findById(1000L)).thenReturn(Optional.of(plan));
        when(datePlanRepository.save(any(DatePlan.class))).thenAnswer(i -> i.getArgument(0));

        DateFeedbackRequest feedbackReq = new DateFeedbackRequest();
        feedbackReq.setFeedback("WOULD_MEET_AGAIN");
        feedbackReq.setPrivateNotes("Wonderful conversation");

        DatePlanResponse proposerResp = datePlanService.submitFeedback(100L, 1000L, feedbackReq);
        assertEquals("WOULD_MEET_AGAIN", proposerResp.getMyFeedback());
        assertEquals("Wonderful conversation", proposerResp.getMyPrivateNotes());

        // Now view from recipient's perspective: proposer's private notes must NOT be revealed in recipient's response
        DatePlanResponse recipientResp = DatePlanResponse.fromEntity(plan, 200L);
        assertNull(recipientResp.getMyFeedback());
        assertNull(recipientResp.getMyPrivateNotes());
    }
}
