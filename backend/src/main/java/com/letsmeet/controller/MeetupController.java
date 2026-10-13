package com.letsmeet.controller;

import com.letsmeet.dto.request.MeetupCheckoutRequest;
import com.letsmeet.dto.request.VerifyPaymentRequest;
import com.letsmeet.dto.response.*;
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

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/meetups")
@Tag(name = "Meetups & Ticketing", description = "Public event discovery, ticket selection, booking checkout, and pass access")
public class MeetupController {

    private final MeetupService meetupService;

    public MeetupController(MeetupService meetupService) {
        this.meetupService = meetupService;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // PUBLIC DISCOVERY APIS
    // ─────────────────────────────────────────────────────────────────────────

    @GetMapping("/categories")
    @Operation(summary = "Get all official meetup categories with active event counts")
    public ResponseEntity<ApiResponse<List<MeetupCategoryResponse>>> getCategories() {
        List<MeetupCategoryResponse> categories = meetupService.getCategories();
        return ResponseEntity.ok(ApiResponse.success(categories));
    }

    @GetMapping
    @Operation(summary = "Discover published meetups with multi-criteria filtering and pagination")
    public ResponseEntity<ApiResponse<Page<MeetupSummaryResponse>>> getMeetups(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String timeFilter,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Boolean freeOnly,
            @RequestParam(required = false) String search,
            @RequestParam(required = false, defaultValue = "date_asc") String sortBy,
            @RequestParam(required = false, defaultValue = "0") int page,
            @RequestParam(required = false, defaultValue = "12") int size
    ) {
        Sort sort = "date_desc".equalsIgnoreCase(sortBy)
                ? Sort.by(Sort.Direction.DESC, "startDateTime")
                : Sort.by(Sort.Direction.ASC, "startDateTime");

        Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(50, Math.max(1, size)), sort);
        Page<MeetupSummaryResponse> result = meetupService.getPublicMeetups(
                category, city, timeFilter, minPrice, maxPrice, freeOnly, search, sortBy, pageable
        );
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @GetMapping("/featured")
    @Operation(summary = "Get featured and trending upcoming meetups")
    public ResponseEntity<ApiResponse<List<MeetupSummaryResponse>>> getFeaturedMeetups() {
        List<MeetupSummaryResponse> featured = meetupService.getFeaturedMeetups();
        return ResponseEntity.ok(ApiResponse.success(featured));
    }

    @GetMapping("/{idOrSlug}")
    @Operation(summary = "Get comprehensive meetup details, agenda, venue rules, and available ticket tiers")
    public ResponseEntity<ApiResponse<MeetupDetailResponse>> getMeetupDetail(@PathVariable String idOrSlug) {
        MeetupDetailResponse detail = meetupService.getMeetupBySlugOrId(idOrSlug);
        return ResponseEntity.ok(ApiResponse.success(detail));
    }

    // ─────────────────────────────────────────────────────────────────────────
    // AUTHENTICATED MEMBER BOOKING & TICKETS
    // ─────────────────────────────────────────────────────────────────────────

    @PostMapping("/{meetupId}/checkout")
    @Operation(summary = "Initiate ticket purchase or claim complimentary passes with atomic inventory hold")
    public ResponseEntity<ApiResponse<MeetupBookingResponse>> checkout(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long meetupId,
            @Valid @RequestBody MeetupCheckoutRequest request
    ) {
        MeetupBookingResponse response = meetupService.checkout(userDetails.getId(), meetupId, request);
        String message = "CONFIRMED".equalsIgnoreCase(response.getStatus().name())
                ? "Complimentary passes confirmed successfully!"
                : "Checkout initiated. Please complete payment within 15 minutes to secure your tickets.";
        return ResponseEntity.ok(ApiResponse.success(message, response));
    }

    @PostMapping("/bookings/{bookingReference}/verify-payment")
    @Operation(summary = "Verify gateway payment signature and issue valid digital admission tickets")
    public ResponseEntity<ApiResponse<MeetupBookingResponse>> verifyPayment(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String bookingReference,
            @RequestBody VerifyPaymentRequest request
    ) {
        MeetupBookingResponse response = meetupService.verifyPayment(userDetails.getId(), bookingReference, request);
        return ResponseEntity.ok(ApiResponse.success("Payment verified! Your admission passes have been issued.", response));
    }

    @PostMapping("/bookings/{bookingReference}/cancel")
    @Operation(summary = "Cancel a booked meetup admission in accordance with event policy")
    public ResponseEntity<ApiResponse<MeetupBookingResponse>> cancelBooking(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String bookingReference,
            @RequestParam(required = false) String reason
    ) {
        MeetupBookingResponse response = meetupService.cancelBooking(userDetails.getId(), bookingReference, reason);
        return ResponseEntity.ok(ApiResponse.success("Booking cancelled successfully.", response));
    }

    @GetMapping("/bookings/{bookingReference}")
    @Operation(summary = "Get single booking summary and payment status")
    public ResponseEntity<ApiResponse<MeetupBookingResponse>> getBooking(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String bookingReference
    ) {
        MeetupBookingResponse response = meetupService.getBookingByReference(userDetails.getId(), bookingReference);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/my-bookings")
    @Operation(summary = "Get authenticated member's booking history")
    public ResponseEntity<ApiResponse<Page<MeetupBookingResponse>>> getMyBookings(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam(required = false, defaultValue = "0") int page,
            @RequestParam(required = false, defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(50, Math.max(1, size)));
        Page<MeetupBookingResponse> bookings = meetupService.getUserBookings(userDetails.getId(), pageable);
        return ResponseEntity.ok(ApiResponse.success(bookings));
    }

    @GetMapping("/my-tickets")
    @Operation(summary = "Get authenticated member's issued digital tickets with QR credentials")
    public ResponseEntity<ApiResponse<Page<MeetupTicketResponse>>> getMyTickets(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam(required = false, defaultValue = "0") int page,
            @RequestParam(required = false, defaultValue = "20") int size
    ) {
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(50, Math.max(1, size)));
        Page<MeetupTicketResponse> tickets = meetupService.getUserTickets(userDetails.getId(), pageable);
        return ResponseEntity.ok(ApiResponse.success(tickets));
    }

    @GetMapping("/tickets/{ticketNumber}")
    @Operation(summary = "Get digital ticket pass details and QR token")
    public ResponseEntity<ApiResponse<MeetupTicketResponse>> getTicket(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String ticketNumber
    ) {
        MeetupTicketResponse ticket = meetupService.getTicketByNumber(userDetails.getId(), ticketNumber);
        return ResponseEntity.ok(ApiResponse.success(ticket));
    }
}
