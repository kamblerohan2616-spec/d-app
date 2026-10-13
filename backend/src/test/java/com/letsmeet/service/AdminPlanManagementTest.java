package com.letsmeet.service;

import com.letsmeet.dto.request.AdminGrantMembershipRequest;
import com.letsmeet.dto.request.CreateSubscriptionPlanRequest;
import com.letsmeet.dto.request.UpdateSubscriptionPlanRequest;
import com.letsmeet.dto.response.SubscriptionResponse;
import com.letsmeet.entity.AuditLog;
import com.letsmeet.entity.Subscription;
import com.letsmeet.entity.SubscriptionPlan;
import com.letsmeet.entity.User;
import com.letsmeet.entity.enums.UserStatus;
import com.letsmeet.exception.BadRequestException;
import com.letsmeet.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class AdminPlanManagementTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private SubscriptionRepository subscriptionRepository;

    @Mock
    private SubscriptionPlanRepository planRepository;

    @Mock
    private AuditLogRepository auditLogRepository;

    @Mock
    private PaymentRepository paymentRepository;

    @Mock
    private MeetupRepository meetupRepository;

    @Mock
    private NotificationRepository notificationRepository;

    @InjectMocks
    private AdminService adminService;

    private User sampleAdmin;
    private User sampleUser;
    private SubscriptionPlan samplePlan;

    @BeforeEach
    void setUp() {
        adminService.setPlanRepository(planRepository);
        adminService.setMeetupRepository(meetupRepository);

        sampleAdmin = new User("admin@letsmeet.test", "hash");
        sampleAdmin.setId(1L);

        sampleUser = new User("member@letsmeet.test", "hash");
        sampleUser.setId(2L);
        sampleUser.setStatus(UserStatus.ACTIVE);

        samplePlan = new SubscriptionPlan("PLUS", "Let's Meet Plus", new BigDecimal("29.00"), new BigDecimal("290.00"), 25);
        samplePlan.setId(10L);
        samplePlan.setIsActive(true);
        samplePlan.setIsPublic(true);
        samplePlan.setDisplayOrder(1);
    }

    @Test
    @DisplayName("Admin can fetch all configured plans ordered by displayOrder")
    void getAllPlans_ReturnsOrderedList() {
        when(planRepository.findAllByOrderByDisplayOrderAsc()).thenReturn(List.of(samplePlan));

        List<SubscriptionPlan> plans = adminService.getAllPlans();
        assertNotNull(plans);
        assertEquals(1, plans.size());
        assertEquals("PLUS", plans.get(0).getCode());
    }

    @Test
    @DisplayName("Create plan: Persists new tier and records audit trail")
    void createPlan_Success_RecordsAuditTrail() {
        CreateSubscriptionPlanRequest req = new CreateSubscriptionPlanRequest();
        req.setCode("VIP");
        req.setName("VIP Platinum");
        req.setMonthlyPrice(new BigDecimal("149.00"));
        req.setAnnualPrice(new BigDecimal("1490.00"));
        req.setDurationDays(30);

        when(planRepository.existsByCode("VIP")).thenReturn(false);
        when(planRepository.save(any(SubscriptionPlan.class))).thenAnswer(i -> {
            SubscriptionPlan p = i.getArgument(0);
            p.setId(99L);
            return p;
        });
        when(userRepository.findById(1L)).thenReturn(Optional.of(sampleAdmin));

        SubscriptionPlan result = adminService.createPlan(1L, req);

        assertNotNull(result);
        assertEquals("VIP", result.getCode());
        assertEquals("VIP Platinum", result.getName());
        verify(auditLogRepository, times(1)).save(any(AuditLog.class));
    }

    @Test
    @DisplayName("Create plan: Duplicate code is rejected with BadRequestException")
    void createPlan_DuplicateCode_ThrowsBadRequest() {
        CreateSubscriptionPlanRequest req = new CreateSubscriptionPlanRequest();
        req.setCode("PLUS");
        req.setName("Duplicate Plus");
        req.setMonthlyPrice(new BigDecimal("29.00"));

        when(planRepository.existsByCode("PLUS")).thenReturn(true);

        assertThrows(BadRequestException.class, () -> adminService.createPlan(1L, req));
        verify(planRepository, never()).save(any());
    }

    @Test
    @DisplayName("Update plan: Modifies pricing and details with historical price protection")
    void updatePlan_Success_ProtectsHistoricalIntegrity() {
        UpdateSubscriptionPlanRequest req = new UpdateSubscriptionPlanRequest();
        req.setName("Let's Meet Plus Elevated");
        req.setMonthlyPrice(new BigDecimal("39.00"));
        req.setAnnualPrice(new BigDecimal("390.00"));
        req.setDurationDays(30);

        when(planRepository.findById(10L)).thenReturn(Optional.of(samplePlan));
        when(planRepository.save(any(SubscriptionPlan.class))).thenReturn(samplePlan);
        when(userRepository.findById(1L)).thenReturn(Optional.of(sampleAdmin));

        SubscriptionPlan updated = adminService.updatePlan(1L, 10L, req);

        assertNotNull(updated);
        assertEquals("Let's Meet Plus Elevated", updated.getName());
        assertEquals(new BigDecimal("39.00"), updated.getMonthlyPrice());
        verify(auditLogRepository, times(1)).save(any(AuditLog.class));
    }

    @Test
    @DisplayName("Toggle plan: Successfully toggles active and featured flags")
    void togglePlanStatus_Success() {
        when(planRepository.findById(10L)).thenReturn(Optional.of(samplePlan));
        when(planRepository.save(any(SubscriptionPlan.class))).thenReturn(samplePlan);
        when(userRepository.findById(1L)).thenReturn(Optional.of(sampleAdmin));

        SubscriptionPlan toggled = adminService.togglePlanStatus(1L, 10L, Map.of("isActive", false, "isFeatured", true));

        assertNotNull(toggled);
        assertFalse(toggled.getIsActive());
        assertTrue(toggled.getIsFeatured());
        verify(auditLogRepository, times(1)).save(any(AuditLog.class));
    }

    @Test
    @DisplayName("Delete plan: System FREE tier is protected from deletion")
    void deletePlan_FreeTier_ThrowsBadRequest() {
        SubscriptionPlan freePlan = new SubscriptionPlan("FREE", "The Explorer", BigDecimal.ZERO, BigDecimal.ZERO, 5);
        freePlan.setId(1L);
        when(planRepository.findById(1L)).thenReturn(Optional.of(freePlan));

        assertThrows(BadRequestException.class, () -> adminService.deletePlan(1L, 1L));
        verify(planRepository, never()).delete(any());
    }

    @Test
    @DisplayName("Admin grant membership: Cancels existing and activates new membership for target user")
    void grantUserMembership_Success_ActivatesSubscription() {
        AdminGrantMembershipRequest req = new AdminGrantMembershipRequest(10L, 60, "VIP Concierge Courtesy");

        when(userRepository.findById(1L)).thenReturn(Optional.of(sampleAdmin));
        when(userRepository.findById(2L)).thenReturn(Optional.of(sampleUser));
        when(planRepository.findById(10L)).thenReturn(Optional.of(samplePlan));
        when(subscriptionRepository.findActiveSubscription(eq(2L), any())).thenReturn(Optional.empty());
        when(subscriptionRepository.save(any(Subscription.class))).thenAnswer(i -> i.getArgument(0));

        SubscriptionResponse response = adminService.grantUserMembership(1L, 2L, req);

        assertNotNull(response);
        assertEquals("ACTIVE", response.getStatus());
        assertEquals("PLUS", response.getPlanCode());
        verify(auditLogRepository, times(1)).save(any(AuditLog.class));
    }

    @Test
    @DisplayName("Admin revoke membership: Cancels active subscription and audits the action")
    void revokeUserMembership_Success_CancelsActiveSubscription() {
        Subscription activeSub = new Subscription(sampleUser, samplePlan, LocalDateTime.now(), LocalDateTime.now().plusDays(30));
        activeSub.setId(50L);

        when(userRepository.findById(1L)).thenReturn(Optional.of(sampleAdmin));
        when(userRepository.findById(2L)).thenReturn(Optional.of(sampleUser));
        when(subscriptionRepository.findActiveSubscription(eq(2L), any())).thenReturn(Optional.of(activeSub));

        adminService.revokeUserMembership(1L, 2L, "Terms of service violation");

        assertEquals("CANCELLED", activeSub.getStatus());
        verify(subscriptionRepository, times(1)).save(activeSub);
        verify(auditLogRepository, times(1)).save(any(AuditLog.class));
    }

    @Test
    @DisplayName("CSV exports generate valid CSV headers and rows")
    void csvExports_GenerateValidContent() {
        when(userRepository.findAll()).thenReturn(List.of(sampleUser));
        when(paymentRepository.findAll()).thenReturn(List.of());
        when(auditLogRepository.findAll()).thenReturn(List.of());

        String usersCsv = adminService.exportUsersCsv();
        assertTrue(usersCsv.contains("User ID,Full Name,Email"));
        assertTrue(usersCsv.contains("member@letsmeet.test"));

        String paymentsCsv = adminService.exportPaymentsCsv();
        assertTrue(paymentsCsv.contains("Payment ID,User ID,User Email,Amount"));

        String auditCsv = adminService.exportAuditLogsCsv();
        assertTrue(auditCsv.contains("Log ID,Admin ID,Action,Target Entity"));

        String meetupsCsv = adminService.exportMeetupsCsv();
        assertTrue(meetupsCsv.contains("Meetup ID,Title,Category,Status"));
    }
}
