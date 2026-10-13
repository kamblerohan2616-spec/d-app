package com.letsmeet.controller;

import com.letsmeet.dto.response.ApiResponse;
import com.letsmeet.dto.response.PaymentResponse;
import com.letsmeet.dto.response.UserProfileResponse;
import com.letsmeet.entity.AuditLog;
import com.letsmeet.security.CustomUserDetails;
import com.letsmeet.service.AdminService;
import com.letsmeet.service.PaymentService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.util.Collections;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class AdminRbacAndPaginationTest {

    @Mock
    private AdminService adminService;

    @Mock
    private PaymentService paymentService;

    @InjectMocks
    private AdminController adminController;

    private CustomUserDetails superAdmin;

    @BeforeEach
    void setUp() {
        com.letsmeet.entity.User user = new com.letsmeet.entity.User("superadmin@letsmeet.test", "hash");
        user.setId(999L);
        superAdmin = new CustomUserDetails(user);
    }

    @Test
    @DisplayName("Admin pagination: Negative page number is clamped to 0")
    void getUsers_NegativePage_ClampedToZero() {
        when(adminService.getUsers(any(Pageable.class)))
                .thenReturn(new PageImpl<>(Collections.emptyList()));

        adminController.getUsers(-5, 20);

        ArgumentCaptor<Pageable> pageableCaptor = ArgumentCaptor.forClass(Pageable.class);
        verify(adminService).getUsers(pageableCaptor.capture());
        assertEquals(0, pageableCaptor.getValue().getPageNumber());
    }

    @Test
    @DisplayName("Admin pagination: Excessive size is clamped to maximum 100")
    void getUsers_ExcessiveSize_ClampedTo100() {
        when(adminService.getUsers(any(Pageable.class)))
                .thenReturn(new PageImpl<>(Collections.emptyList()));

        adminController.getUsers(0, 50000);

        ArgumentCaptor<Pageable> pageableCaptor = ArgumentCaptor.forClass(Pageable.class);
        verify(adminService).getUsers(pageableCaptor.capture());
        assertEquals(100, pageableCaptor.getValue().getPageSize());
    }

    @Test
    @DisplayName("Financial controls: verifyPayment delegates to paymentService with admin ID")
    void verifyPayment_SuperAdmin_DelegatesSuccessfully() {
        PaymentResponse mockResponse = new PaymentResponse();
        mockResponse.setStatus("SUCCESS");
        mockResponse.setTransactionId("BANK-REF-999");

        when(paymentService.verifyAndActivatePayment(100L, "BANK-REF-999", 999L))
                .thenReturn(mockResponse);

        ResponseEntity<ApiResponse<PaymentResponse>> response = adminController.verifyPayment(
                superAdmin, 100L, Map.of("transactionId", "BANK-REF-999")
        );

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue(response.getBody().isSuccess());
        verify(paymentService).verifyAndActivatePayment(100L, "BANK-REF-999", 999L);
    }

    @Test
    @DisplayName("Financial controls: rejectPayment delegates to paymentService with rejection reason")
    void rejectPayment_SuperAdmin_DelegatesSuccessfully() {
        PaymentResponse mockResponse = new PaymentResponse();
        mockResponse.setStatus("FAILED");

        when(paymentService.rejectPayment(100L, "Invalid transfer reference", 999L))
                .thenReturn(mockResponse);

        ResponseEntity<ApiResponse<PaymentResponse>> response = adminController.rejectPayment(
                superAdmin, 100L, Map.of("reason", "Invalid transfer reference")
        );

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue(response.getBody().isSuccess());
        verify(paymentService).rejectPayment(100L, "Invalid transfer reference", 999L);
    }

    @Test
    @DisplayName("Financial controls: refundPayment delegates to paymentService with Super Admin ID")
    void refundPayment_SuperAdmin_DelegatesSuccessfully() {
        PaymentResponse mockResponse = new PaymentResponse();
        mockResponse.setStatus("REFUNDED");
        mockResponse.setRefundStatus("PROCESSED");

        when(paymentService.refundPayment(100L, "Duplicate billing concession", 999L))
                .thenReturn(mockResponse);

        ResponseEntity<ApiResponse<PaymentResponse>> response = adminController.refundPayment(
                superAdmin, 100L, Map.of("reason", "Duplicate billing concession")
        );

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue(response.getBody().isSuccess());
        verify(paymentService).refundPayment(100L, "Duplicate billing concession", 999L);
    }

    @Test
    @DisplayName("Platform settings: updateSettings delegates to adminService with Super Admin ID")
    void updateSettings_SuperAdmin_DelegatesSuccessfully() {
        Map<String, String> newSettings = Map.of("currency", "INR", "min_member_age", "21");
        when(adminService.updatePlatformSettings(999L, newSettings)).thenReturn(newSettings);

        ResponseEntity<ApiResponse<Map<String, String>>> response = adminController.updateSettings(
                superAdmin, newSettings
        );

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue(response.getBody().isSuccess());
        assertEquals("INR", response.getBody().getData().get("currency"));
        verify(adminService).updatePlatformSettings(999L, newSettings);
    }

    @Test
    @DisplayName("Admin search: getUsers with search query delegates to search-enabled adminService")
    void getUsers_WithSearchQuery_DelegatesSuccessfully() {
        when(adminService.getUsers(eq("rahul"), any(Pageable.class)))
                .thenReturn(new PageImpl<>(Collections.emptyList()));

        adminController.getUsers("rahul", 0, 20);

        ArgumentCaptor<Pageable> pageableCaptor = ArgumentCaptor.forClass(Pageable.class);
        verify(adminService).getUsers(eq("rahul"), pageableCaptor.capture());
        assertEquals(0, pageableCaptor.getValue().getPageNumber());
    }
}
