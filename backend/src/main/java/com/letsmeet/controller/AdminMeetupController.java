package com.letsmeet.controller;

import com.letsmeet.dto.request.*;
import com.letsmeet.dto.response.*;
import com.letsmeet.entity.enums.MeetupStatus;
import com.letsmeet.entity.enums.TicketStatus;
import com.letsmeet.security.CustomUserDetails;
import com.letsmeet.service.MeetupService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/meetups")
@Tag(name = "Admin Meetup Management", description = "Admin meetup lifecycle, ticketing inventory, QR admission check-in, and attendee management")
public class AdminMeetupController {

    private final MeetupService meetupService;

    public AdminMeetupController(MeetupService meetupService) {
        this.meetupService = meetupService;
    }

    @GetMapping("/overview")
    @Operation(summary = "Get high-level meetups, ticket sales, revenue, and check-in metrics")
    public ResponseEntity<ApiResponse<MeetupOverviewResponse>> getOverview() {
        MeetupOverviewResponse overview = meetupService.getAdminOverview();
        return ResponseEntity.ok(ApiResponse.success(overview));
    }

    @GetMapping
    @Operation(summary = "List all platform meetups across all statuses with filtering and pagination")
    public ResponseEntity<ApiResponse<Page<MeetupSummaryResponse>>> getMeetups(
            @RequestParam(required = false) MeetupStatus status,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String search,
            @RequestParam(required = false, defaultValue = "0") int page,
            @RequestParam(required = false, defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(100, Math.max(1, size)), Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<MeetupSummaryResponse> list = meetupService.getAdminMeetups(status, category, city, search, pageable);
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @PostMapping
    @Operation(summary = "Create a new official meetup dossier in DRAFT status")
    public ResponseEntity<ApiResponse<MeetupDetailResponse>> createMeetup(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody CreateMeetupRequest request
    ) {
        MeetupDetailResponse response = meetupService.createMeetup(userDetails.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Meetup created successfully in DRAFT mode", response));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get complete meetup administrative configuration and ticket inventory")
    public ResponseEntity<ApiResponse<MeetupDetailResponse>> getMeetupDetail(@PathVariable Long id) {
        MeetupDetailResponse detail = meetupService.getAdminMeetupDetail(id);
        return ResponseEntity.ok(ApiResponse.success(detail));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update an existing meetup's configuration, venue, and policies")
    public ResponseEntity<ApiResponse<MeetupDetailResponse>> updateMeetup(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id,
            @Valid @RequestBody UpdateMeetupRequest request
    ) {
        MeetupDetailResponse response = meetupService.updateMeetup(userDetails.getId(), id, request);
        return ResponseEntity.ok(ApiResponse.success("Meetup updated successfully", response));
    }

    @PostMapping("/{id}/publish")
    @Operation(summary = "Publish a meetup and make its ticket tiers purchasable publicly")
    public ResponseEntity<ApiResponse<MeetupDetailResponse>> publishMeetup(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id
    ) {
        MeetupDetailResponse response = meetupService.publishMeetup(userDetails.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("Meetup published successfully", response));
    }

    @PostMapping("/{id}/unpublish")
    @Operation(summary = "Unpublish a meetup back to DRAFT status")
    public ResponseEntity<ApiResponse<MeetupDetailResponse>> unpublishMeetup(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id
    ) {
        MeetupDetailResponse response = meetupService.unpublishMeetup(userDetails.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("Meetup unpublished to DRAFT", response));
    }

    @PostMapping("/{id}/cancel")
    @Operation(summary = "Cancel a meetup, invalidate active tickets, and queue attendee notifications")
    public ResponseEntity<ApiResponse<MeetupDetailResponse>> cancelMeetup(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id,
            @Valid @RequestBody CancelMeetupRequest request
    ) {
        MeetupDetailResponse response = meetupService.cancelMeetup(userDetails.getId(), id, request.getReason());
        return ResponseEntity.ok(ApiResponse.success("Meetup cancelled and attendees notified", response));
    }

    // ─────────────────────────────────────────────────────────────────────────
    // TICKET TYPE TIER MANAGEMENT
    // ─────────────────────────────────────────────────────────────────────────

    @PostMapping("/{id}/ticket-types")
    @Operation(summary = "Add a new ticket tier (Early Bird, VIP, Complimentary, etc.)")
    public ResponseEntity<ApiResponse<MeetupTicketTypeResponse>> addTicketType(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id,
            @Valid @RequestBody CreateTicketTypeRequest request
    ) {
        MeetupTicketTypeResponse response = meetupService.addTicketType(userDetails.getId(), id, request);
        return ResponseEntity.ok(ApiResponse.success("Ticket tier added successfully", response));
    }

    @PutMapping("/{id}/ticket-types/{ticketTypeId}")
    @Operation(summary = "Update pricing, inventory, or sales dates for a ticket tier")
    public ResponseEntity<ApiResponse<MeetupTicketTypeResponse>> updateTicketType(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id,
            @PathVariable Long ticketTypeId,
            @Valid @RequestBody CreateTicketTypeRequest request
    ) {
        MeetupTicketTypeResponse response = meetupService.updateTicketType(userDetails.getId(), id, ticketTypeId, request);
        return ResponseEntity.ok(ApiResponse.success("Ticket tier updated successfully", response));
    }

    @DeleteMapping("/{id}/ticket-types/{ticketTypeId}")
    @Operation(summary = "Delete an unsold ticket tier")
    public ResponseEntity<ApiResponse<Void>> deleteTicketType(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id,
            @PathVariable Long ticketTypeId
    ) {
        meetupService.deleteTicketType(userDetails.getId(), id, ticketTypeId);
        return ResponseEntity.ok(ApiResponse.success("Ticket tier deleted successfully"));
    }

    // ─────────────────────────────────────────────────────────────────────────
    // ATTENDEE & QR CHECK-IN MANAGEMENT
    // ─────────────────────────────────────────────────────────────────────────

    @GetMapping("/{id}/attendees")
    @Operation(summary = "Get list of registered attendees and admission status for a meetup")
    public ResponseEntity<ApiResponse<Page<AttendeeResponse>>> getAttendees(
            @PathVariable Long id,
            @RequestParam(required = false) TicketStatus status,
            @RequestParam(required = false) String search,
            @RequestParam(required = false, defaultValue = "0") int page,
            @RequestParam(required = false, defaultValue = "25") int size
    ) {
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(100, Math.max(1, size)));
        Page<AttendeeResponse> attendees = meetupService.getMeetupAttendees(id, status, search, pageable);
        return ResponseEntity.ok(ApiResponse.success(attendees));
    }

    @PostMapping("/{id}/check-in")
    @Operation(summary = "Validate attendee QR pass or manual ticket reference at venue entrance")
    public ResponseEntity<ApiResponse<CheckInResponse>> checkIn(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id,
            @RequestBody CheckInRequest request
    ) {
        CheckInResponse response = meetupService.checkInTicket(userDetails.getId(), id, request);
        return ResponseEntity.ok(ApiResponse.success(response.getMessage(), response));
    }

    @PostMapping("/bookings/{bookingReference}/refund")
    @Operation(summary = "Process refund for a booking and update admission ticket validity")
    public ResponseEntity<ApiResponse<MeetupBookingResponse>> processRefund(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String bookingReference,
            @Valid @RequestBody RefundBookingRequest request
    ) {
        MeetupBookingResponse response = meetupService.processAdminRefund(userDetails.getId(), bookingReference, request);
        return ResponseEntity.ok(ApiResponse.success("Refund processed successfully", response));
    }
}
