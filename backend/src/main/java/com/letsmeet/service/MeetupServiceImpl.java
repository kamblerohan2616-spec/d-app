package com.letsmeet.service;

import com.letsmeet.dto.request.*;
import com.letsmeet.dto.response.*;
import com.letsmeet.entity.*;
import com.letsmeet.entity.enums.*;
import com.letsmeet.exception.BadRequestException;
import com.letsmeet.exception.ForbiddenException;
import com.letsmeet.exception.ResourceNotFoundException;
import com.letsmeet.repository.*;
import com.letsmeet.service.payment.MeetupPaymentGateway;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.Year;
import java.util.*;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
public class MeetupServiceImpl implements MeetupService {

    private static final Logger log = LoggerFactory.getLogger(MeetupServiceImpl.class);

    private final MeetupRepository meetupRepository;
    private final MeetupCategoryRepository categoryRepository;
    private final MeetupTicketTypeRepository ticketTypeRepository;
    private final MeetupBookingRepository bookingRepository;
    private final MeetupPaymentRepository paymentRepository;
    private final MeetupTicketRepository ticketRepository;
    private final MeetupCheckInLogRepository checkInLogRepository;
    private final MeetupRefundRepository refundRepository;
    private final UserRepository userRepository;
    private final MeetupPaymentGateway paymentGateway;

    @Autowired(required = false)
    private NotificationRepository notificationRepository;

    public MeetupServiceImpl(MeetupRepository meetupRepository,
                             MeetupCategoryRepository categoryRepository,
                             MeetupTicketTypeRepository ticketTypeRepository,
                             MeetupBookingRepository bookingRepository,
                             MeetupPaymentRepository paymentRepository,
                             MeetupTicketRepository ticketRepository,
                             MeetupCheckInLogRepository checkInLogRepository,
                             MeetupRefundRepository refundRepository,
                             UserRepository userRepository,
                             MeetupPaymentGateway paymentGateway) {
        this.meetupRepository = meetupRepository;
        this.categoryRepository = categoryRepository;
        this.ticketTypeRepository = ticketTypeRepository;
        this.bookingRepository = bookingRepository;
        this.paymentRepository = paymentRepository;
        this.ticketRepository = ticketRepository;
        this.checkInLogRepository = checkInLogRepository;
        this.refundRepository = refundRepository;
        this.userRepository = userRepository;
        this.paymentGateway = paymentGateway;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // 1. CATEGORIES
    // ─────────────────────────────────────────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public List<MeetupCategoryResponse> getCategories() {
        List<MeetupCategory> categories = categoryRepository.findByIsActiveTrueOrderByDisplayOrderAsc();
        List<MeetupCategoryResponse> list = new ArrayList<>();
        for (MeetupCategory cat : categories) {
            long count = meetupRepository.findMeetupsFiltered(MeetupStatus.PUBLISHED, cat.getCode(), null, null, null, null, Pageable.unpaged()).getTotalElements();
            list.add(new MeetupCategoryResponse(
                    cat.getId(),
                    cat.getCode(),
                    cat.getName(),
                    cat.getDescription(),
                    cat.getIcon(),
                    cat.getDisplayOrder(),
                    count
            ));
        }
        return list;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // 2. PUBLIC DISCOVERY
    // ─────────────────────────────────────────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public Page<MeetupSummaryResponse> getPublicMeetups(String category, String city, String timeFilter,
                                                         BigDecimal minPrice, BigDecimal maxPrice, Boolean freeOnly,
                                                         String search, String sortBy, Pageable pageable) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime fromDate = null;
        LocalDateTime toDate = null;

        if ("today".equalsIgnoreCase(timeFilter)) {
            fromDate = now.toLocalDate().atStartOfDay();
            toDate = now.toLocalDate().atTime(23, 59, 59);
        } else if ("this_weekend".equalsIgnoreCase(timeFilter)) {
            fromDate = now;
            toDate = now.plusDays(7);
        } else if ("this_month".equalsIgnoreCase(timeFilter)) {
            fromDate = now;
            toDate = now.plusDays(30);
        } else {
            // Default only future meetups
            fromDate = now;
        }

        Page<Meetup> page = meetupRepository.findMeetupsFiltered(
                MeetupStatus.PUBLISHED,
                (category != null && !category.isBlank() && !"ALL".equalsIgnoreCase(category)) ? category : null,
                (city != null && !city.isBlank() && !"ALL".equalsIgnoreCase(city)) ? city : null,
                fromDate,
                toDate,
                (search != null && !search.isBlank()) ? search.trim() : null,
                pageable
        );

        return page.map(this::mapToSummaryResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public List<MeetupSummaryResponse> getFeaturedMeetups() {
        List<Meetup> upcoming = meetupRepository.findUpcomingPublished(MeetupStatus.PUBLISHED, LocalDateTime.now());
        return upcoming.stream()
                .limit(6)
                .map(this::mapToSummaryResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public MeetupDetailResponse getMeetupBySlugOrId(String slugOrId) {
        Meetup meetup;
        if (slugOrId.matches("^\\d+$")) {
            meetup = meetupRepository.findById(Long.parseLong(slugOrId))
                    .orElseThrow(() -> new ResourceNotFoundException("Meetup not found: " + slugOrId));
        } else {
            meetup = meetupRepository.findBySlug(slugOrId)
                    .orElseThrow(() -> new ResourceNotFoundException("Meetup not found with slug: " + slugOrId));
        }

        // Public check: allow published or completed. For drafts/cancelled, admin check happens elsewhere.
        return mapToDetailResponse(meetup);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // 3. ADMIN MEETUP OPERATIONS
    // ─────────────────────────────────────────────────────────────────────────

    @Override
    @Transactional
    public MeetupDetailResponse createMeetup(Long adminUserId, CreateMeetupRequest request) {
        User admin = userRepository.findById(adminUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Admin user not found"));

        validateMeetupDates(request.getStartDateTime(), request.getEndDateTime(), request.getRegistrationDeadline());

        Meetup meetup = new Meetup();
        meetup.setTitle(request.getTitle().trim());
        meetup.setSlug(generateUniqueSlug(request.getSlug(), request.getTitle()));
        meetup.setCategoryCode(request.getCategoryCode());
        meetup.setSubcategory(request.getSubcategory());
        meetup.setShortSummary(request.getShortSummary().trim());
        meetup.setDescription(request.getDescription().trim());
        meetup.setCoverImageUrl(request.getCoverImageUrl().trim());
        meetup.setGalleryImages(request.getGalleryImages());
        meetup.setAgenda(request.getAgenda());
        meetup.setRules(request.getRules());
        meetup.setCity(request.getCity().trim());
        meetup.setVenueName(request.getVenueName().trim());
        meetup.setVenueAddress(request.getVenueAddress().trim());
        meetup.setMapLink(request.getMapLink());
        meetup.setMeetingInstructions(request.getMeetingInstructions());
        meetup.setStartDateTime(request.getStartDateTime());
        meetup.setEndDateTime(request.getEndDateTime());
        meetup.setTimezone(request.getTimezone() != null ? request.getTimezone() : "Asia/Kolkata");
        meetup.setRegistrationDeadline(request.getRegistrationDeadline());
        meetup.setTotalCapacity(request.getTotalCapacity());
        meetup.setRemainingCapacity(request.getTotalCapacity());
        meetup.setMinAge(request.getMinAge());
        meetup.setMaxAge(request.getMaxAge());
        meetup.setAccessibilityInfo(request.getAccessibilityInfo());
        meetup.setContactInfo(request.getContactInfo());
        meetup.setCancellationPolicy(request.getCancellationPolicy());
        meetup.setStatus(MeetupStatus.DRAFT);
        meetup.setCreatedBy(admin);

        Meetup saved = meetupRepository.save(meetup);

        // Pre-create a Standard Admission ticket type by default
        MeetupTicketType standardTicket = new MeetupTicketType();
        standardTicket.setMeetup(saved);
        standardTicket.setName("Standard Admission");
        standardTicket.setDescription("General access pass to " + saved.getTitle());
        standardTicket.setPrice(BigDecimal.ZERO);
        standardTicket.setCurrency("INR");
        standardTicket.setTotalQuantity(saved.getTotalCapacity());
        standardTicket.setAvailableQuantity(saved.getTotalCapacity());
        standardTicket.setPerUserLimit(5);
        standardTicket.setIsActive(true);
        ticketTypeRepository.save(standardTicket);

        saved.getTicketTypes().add(standardTicket);
        return mapToDetailResponse(saved);
    }

    @Override
    @Transactional
    public MeetupDetailResponse updateMeetup(Long adminUserId, Long meetupId, UpdateMeetupRequest request) {
        Meetup meetup = meetupRepository.findById(meetupId)
                .orElseThrow(() -> new ResourceNotFoundException("Meetup not found: " + meetupId));

        if (meetup.getStatus() == MeetupStatus.COMPLETED || meetup.getStatus() == MeetupStatus.CANCELLED) {
            throw new BadRequestException("Cannot edit a " + meetup.getStatus() + " meetup");
        }

        validateMeetupDates(request.getStartDateTime(), request.getEndDateTime(), request.getRegistrationDeadline());

        meetup.setTitle(request.getTitle().trim());
        if (request.getCategoryCode() != null && !request.getCategoryCode().isBlank()) {
            meetup.setCategoryCode(request.getCategoryCode());
        }
        meetup.setSubcategory(request.getSubcategory());
        meetup.setShortSummary(request.getShortSummary().trim());
        meetup.setDescription(request.getDescription().trim());
        meetup.setCoverImageUrl(request.getCoverImageUrl().trim());
        meetup.setGalleryImages(request.getGalleryImages());
        meetup.setAgenda(request.getAgenda());
        meetup.setRules(request.getRules());
        meetup.setCity(request.getCity().trim());
        meetup.setVenueName(request.getVenueName().trim());
        meetup.setVenueAddress(request.getVenueAddress().trim());
        meetup.setMapLink(request.getMapLink());
        meetup.setMeetingInstructions(request.getMeetingInstructions());
        meetup.setStartDateTime(request.getStartDateTime());
        meetup.setEndDateTime(request.getEndDateTime());
        if (request.getTimezone() != null) meetup.setTimezone(request.getTimezone());
        meetup.setRegistrationDeadline(request.getRegistrationDeadline());

        // Update capacity if modified
        if (!meetup.getTotalCapacity().equals(request.getTotalCapacity())) {
            int difference = request.getTotalCapacity() - meetup.getTotalCapacity();
            meetup.setTotalCapacity(request.getTotalCapacity());
            int newRemaining = meetup.getRemainingCapacity() + difference;
            meetup.setRemainingCapacity(Math.max(0, newRemaining));
        }

        meetup.setMinAge(request.getMinAge());
        meetup.setMaxAge(request.getMaxAge());
        meetup.setAccessibilityInfo(request.getAccessibilityInfo());
        meetup.setContactInfo(request.getContactInfo());
        meetup.setCancellationPolicy(request.getCancellationPolicy());

        Meetup saved = meetupRepository.save(meetup);
        return mapToDetailResponse(saved);
    }

    @Override
    @Transactional
    public MeetupDetailResponse publishMeetup(Long adminUserId, Long meetupId) {
        Meetup meetup = meetupRepository.findById(meetupId)
                .orElseThrow(() -> new ResourceNotFoundException("Meetup not found: " + meetupId));

        if (meetup.getStatus() == MeetupStatus.CANCELLED) {
            throw new BadRequestException("Cannot publish a cancelled meetup");
        }

        List<MeetupTicketType> tickets = ticketTypeRepository.findByMeetupIdOrderBySortOrderAsc(meetupId);
        if (tickets.isEmpty()) {
            throw new BadRequestException("Meetup must have at least one ticket type before publishing");
        }

        meetup.setStatus(meetup.getRemainingCapacity() <= 0 ? MeetupStatus.SOLD_OUT : MeetupStatus.PUBLISHED);
        meetup.setPublishedAt(LocalDateTime.now());
        Meetup saved = meetupRepository.save(meetup);
        return mapToDetailResponse(saved);
    }

    @Override
    @Transactional
    public MeetupDetailResponse unpublishMeetup(Long adminUserId, Long meetupId) {
        Meetup meetup = meetupRepository.findById(meetupId)
                .orElseThrow(() -> new ResourceNotFoundException("Meetup not found: " + meetupId));

        if (meetup.getStatus() == MeetupStatus.CANCELLED || meetup.getStatus() == MeetupStatus.COMPLETED) {
            throw new BadRequestException("Cannot unpublish a " + meetup.getStatus() + " meetup");
        }

        meetup.setStatus(MeetupStatus.DRAFT);
        Meetup saved = meetupRepository.save(meetup);
        return mapToDetailResponse(saved);
    }

    @Override
    @Transactional
    public MeetupDetailResponse cancelMeetup(Long adminUserId, Long meetupId, String reason) {
        Meetup meetup = meetupRepository.findById(meetupId)
                .orElseThrow(() -> new ResourceNotFoundException("Meetup not found: " + meetupId));

        if (meetup.getStatus() == MeetupStatus.CANCELLED) {
            return mapToDetailResponse(meetup);
        }

        meetup.setStatus(MeetupStatus.CANCELLED);
        Meetup saved = meetupRepository.save(meetup);

        // Invalidate active tickets
        List<MeetupTicket> tickets = ticketRepository.findByMeetupIdOrderByCreatedAtDesc(meetupId);
        for (MeetupTicket ticket : tickets) {
            if (ticket.getStatus() == TicketStatus.VALID) {
                ticket.setStatus(TicketStatus.CANCELLED);
                ticketRepository.save(ticket);
            }
        }

        // Notify booked attendees
        List<MeetupBooking> bookings = bookingRepository.findByMeetupIdOrderByCreatedAtDesc(meetupId);
        for (MeetupBooking booking : bookings) {
            if (booking.getStatus() == BookingStatus.CONFIRMED) {
                booking.setStatus(BookingStatus.CANCELLED);
                booking.setCancellationReason(reason != null ? reason : "Event cancelled by administration");
                booking.setCancelledAt(LocalDateTime.now());
                bookingRepository.save(booking);

                sendNotification(
                        booking.getUser(),
                        "MEETUP_CANCELLED",
                        "Meetup Cancelled: " + meetup.getTitle(),
                        "The meetup '" + meetup.getTitle() + "' scheduled for " + meetup.getStartDateTime() + " has been cancelled. Any applicable ticket refund has been queued.",
                        "/my-tickets"
                );
            }
        }

        return mapToDetailResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<MeetupSummaryResponse> getAdminMeetups(MeetupStatus status, String category, String city, String search, Pageable pageable) {
        Page<Meetup> page = meetupRepository.findMeetupsFiltered(
                status,
                (category != null && !category.isBlank() && !"ALL".equalsIgnoreCase(category)) ? category : null,
                (city != null && !city.isBlank() && !"ALL".equalsIgnoreCase(city)) ? city : null,
                null,
                null,
                (search != null && !search.isBlank()) ? search.trim() : null,
                pageable
        );
        return page.map(this::mapToSummaryResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public MeetupDetailResponse getAdminMeetupDetail(Long meetupId) {
        Meetup meetup = meetupRepository.findById(meetupId)
                .orElseThrow(() -> new ResourceNotFoundException("Meetup not found: " + meetupId));
        return mapToDetailResponse(meetup);
    }

    @Override
    @Transactional(readOnly = true)
    public MeetupOverviewResponse getAdminOverview() {
        LocalDateTime now = LocalDateTime.now();
        long totalMeetups = meetupRepository.count();
        long upcoming = meetupRepository.countUpcomingMeetups(now);
        long completed = meetupRepository.countCompletedMeetups(now);
        long ticketsSold = bookingRepository.countTotalTicketsSold();
        BigDecimal totalRevenue = bookingRepository.calculateTotalConfirmedRevenue();
        BigDecimal totalRefunds = refundRepository.calculateTotalRefundedAmount();
        long checkIns = ticketRepository.countTotalCheckIns();

        return new MeetupOverviewResponse(
                totalMeetups,
                upcoming,
                completed,
                ticketsSold,
                totalRevenue,
                totalRefunds,
                checkIns
        );
    }

    // ─────────────────────────────────────────────────────────────────────────
    // 4. TICKET TYPES
    // ─────────────────────────────────────────────────────────────────────────

    @Override
    @Transactional
    public MeetupTicketTypeResponse addTicketType(Long adminUserId, Long meetupId, CreateTicketTypeRequest request) {
        Meetup meetup = meetupRepository.findById(meetupId)
                .orElseThrow(() -> new ResourceNotFoundException("Meetup not found: " + meetupId));

        MeetupTicketType ticketType = new MeetupTicketType();
        ticketType.setMeetup(meetup);
        ticketType.setName(request.getName().trim());
        ticketType.setDescription(request.getDescription());
        ticketType.setPrice(request.getPrice() != null ? request.getPrice() : BigDecimal.ZERO);
        ticketType.setCurrency(request.getCurrency() != null ? request.getCurrency() : "INR");
        ticketType.setTotalQuantity(request.getTotalQuantity());
        ticketType.setAvailableQuantity(request.getTotalQuantity());
        ticketType.setSalesStartTime(request.getSalesStartTime());
        ticketType.setSalesEndTime(request.getSalesEndTime());
        ticketType.setPerUserLimit(request.getPerUserLimit() != null ? request.getPerUserLimit() : 5);
        ticketType.setIsActive(request.getIsActive() != null ? request.getIsActive() : true);
        ticketType.setTaxPercentage(request.getTaxPercentage() != null ? request.getTaxPercentage() : BigDecimal.ZERO);
        ticketType.setSortOrder(request.getSortOrder() != null ? request.getSortOrder() : 0);

        MeetupTicketType saved = ticketTypeRepository.save(ticketType);
        return mapToTicketTypeResponse(saved);
    }

    @Override
    @Transactional
    public MeetupTicketTypeResponse updateTicketType(Long adminUserId, Long meetupId, Long ticketTypeId, CreateTicketTypeRequest request) {
        MeetupTicketType ticketType = ticketTypeRepository.findById(ticketTypeId)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket type not found: " + ticketTypeId));

        if (!ticketType.getMeetup().getId().equals(meetupId)) {
            throw new BadRequestException("Ticket type does not belong to meetup: " + meetupId);
        }

        ticketType.setName(request.getName().trim());
        ticketType.setDescription(request.getDescription());
        ticketType.setPrice(request.getPrice() != null ? request.getPrice() : BigDecimal.ZERO);
        if (request.getCurrency() != null) ticketType.setCurrency(request.getCurrency());

        // Update quantity
        if (!ticketType.getTotalQuantity().equals(request.getTotalQuantity())) {
            int difference = request.getTotalQuantity() - ticketType.getTotalQuantity();
            ticketType.setTotalQuantity(request.getTotalQuantity());
            ticketType.setAvailableQuantity(Math.max(0, ticketType.getAvailableQuantity() + difference));
        }

        ticketType.setSalesStartTime(request.getSalesStartTime());
        ticketType.setSalesEndTime(request.getSalesEndTime());
        if (request.getPerUserLimit() != null) ticketType.setPerUserLimit(request.getPerUserLimit());
        if (request.getIsActive() != null) ticketType.setIsActive(request.getIsActive());
        if (request.getTaxPercentage() != null) ticketType.setTaxPercentage(request.getTaxPercentage());
        if (request.getSortOrder() != null) ticketType.setSortOrder(request.getSortOrder());

        MeetupTicketType saved = ticketTypeRepository.save(ticketType);
        return mapToTicketTypeResponse(saved);
    }

    @Override
    @Transactional
    public void deleteTicketType(Long adminUserId, Long meetupId, Long ticketTypeId) {
        MeetupTicketType ticketType = ticketTypeRepository.findById(ticketTypeId)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket type not found: " + ticketTypeId));

        if (!ticketType.getMeetup().getId().equals(meetupId)) {
            throw new BadRequestException("Ticket type does not belong to meetup: " + meetupId);
        }

        ticketTypeRepository.delete(ticketType);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // 5. BOOKING & CHECKOUT (AUTHENTICATED MEMBER)
    // ─────────────────────────────────────────────────────────────────────────

    @Override
    @Transactional
    public MeetupBookingResponse checkout(Long userId, Long meetupId, MeetupCheckoutRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));

        Meetup meetup = meetupRepository.findById(meetupId)
                .orElseThrow(() -> new ResourceNotFoundException("Meetup not found: " + meetupId));

        if (meetup.getStatus() != MeetupStatus.PUBLISHED) {
            throw new BadRequestException("Meetup is not accepting ticket bookings (Status: " + meetup.getStatus() + ")");
        }

        LocalDateTime now = LocalDateTime.now();
        if (now.isAfter(meetup.getRegistrationDeadline())) {
            throw new BadRequestException("Registration deadline for this meetup has passed");
        }
        if (now.isAfter(meetup.getEndDateTime())) {
            throw new BadRequestException("This meetup has already concluded");
        }

        MeetupTicketType ticketType = ticketTypeRepository.findById(request.getTicketTypeId())
                .orElseThrow(() -> new ResourceNotFoundException("Ticket type not found: " + request.getTicketTypeId()));

        if (!ticketType.getMeetup().getId().equals(meetupId)) {
            throw new BadRequestException("Selected ticket does not belong to this meetup");
        }
        if (!ticketType.getIsActive()) {
            throw new BadRequestException("Selected ticket type is currently inactive");
        }
        if (ticketType.getSalesStartTime() != null && now.isBefore(ticketType.getSalesStartTime())) {
            throw new BadRequestException("Ticket sales have not opened yet");
        }
        if (ticketType.getSalesEndTime() != null && now.isAfter(ticketType.getSalesEndTime())) {
            throw new BadRequestException("Ticket sales for this tier have closed");
        }

        int requestedQty = request.getQuantity();
        if (requestedQty <= 0) {
            throw new BadRequestException("Quantity must be greater than zero");
        }
        if (requestedQty > ticketType.getPerUserLimit()) {
            throw new BadRequestException("Maximum purchase limit is " + ticketType.getPerUserLimit() + " tickets per person");
        }

        int currentPurchased = bookingRepository.countActiveTicketsForUserInMeetup(userId, meetupId);
        if (currentPurchased + requestedQty > ticketType.getPerUserLimit()) {
            throw new BadRequestException("You have already booked " + currentPurchased + " ticket(s). The limit per member is " + ticketType.getPerUserLimit());
        }

        // 1. Transaction-safe atomic capacity decrement on meetup overall
        int decrMeetup = meetupRepository.decrementCapacity(meetupId, requestedQty);
        if (decrMeetup == 0) {
            throw new BadRequestException("This meetup is completely sold out or remaining seats are insufficient");
        }

        // 2. Transaction-safe atomic decrement on ticket type available quantity
        int decrTicket = ticketTypeRepository.decrementAvailableQuantity(ticketType.getId(), requestedQty);
        if (decrTicket == 0) {
            // Roll back overall meetup capacity decrement
            meetupRepository.incrementCapacity(meetupId, requestedQty);
            throw new BadRequestException("Available inventory for this ticket tier is exhausted");
        }

        // Calculate authoritative financial totals on server
        BigDecimal unitPrice = ticketType.getPrice();
        BigDecimal subtotal = unitPrice.multiply(BigDecimal.valueOf(requestedQty));
        BigDecimal tax = BigDecimal.ZERO;
        if (ticketType.getTaxPercentage() != null && ticketType.getTaxPercentage().compareTo(BigDecimal.ZERO) > 0) {
            tax = subtotal.multiply(ticketType.getTaxPercentage()).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        }
        BigDecimal total = subtotal.add(tax);

        // Create booking record
        MeetupBooking booking = new MeetupBooking();
        booking.setBookingReference(generateBookingReference());
        booking.setUser(user);
        booking.setMeetup(meetup);
        booking.setTicketType(ticketType);
        booking.setQuantity(requestedQty);
        booking.setUnitPrice(unitPrice);
        booking.setSubtotalAmount(subtotal);
        booking.setTaxAmount(tax);
        booking.setTotalAmount(total);
        booking.setCurrency(ticketType.getCurrency());
        booking.setAttendeeName(request.getAttendeeName().trim());
        booking.setAttendeeEmail(request.getAttendeeEmail().trim());
        booking.setCustomerNotes(request.getCustomerNotes());
        booking.setReservationExpiresAt(now.plusMinutes(15)); // 15-minute lock

        // Free Ticket Branch (Complimentary / ₹0)
        if (total.compareTo(BigDecimal.ZERO) == 0) {
            booking.setStatus(BookingStatus.CONFIRMED);
            booking.setReservationExpiresAt(null);
            MeetupBooking saved = bookingRepository.save(booking);

            // Generate verified tickets immediately
            List<MeetupTicket> tickets = issueDigitalTickets(saved);
            saved.setTickets(tickets);

            // Create free payment record for auditing
            MeetupPayment freePayment = new MeetupPayment();
            freePayment.setBooking(saved);
            freePayment.setAmount(BigDecimal.ZERO);
            freePayment.setCurrency(saved.getCurrency());
            freePayment.setPaymentReference("AMR-FREE-" + System.currentTimeMillis() + "-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase());
            freePayment.setProvider("FREE_COMPLIMENTARY");
            freePayment.setStatus(MeetupPaymentStatus.SUCCESS);
            freePayment.setVerifiedAt(LocalDateTime.now());
            paymentRepository.save(freePayment);

            sendNotification(
                    user,
                    "MEETUP_BOOKING_CONFIRMED",
                    "Meetup Passes Confirmed: " + meetup.getTitle(),
                    "Your " + requestedQty + " complimentary pass(es) for " + meetup.getTitle() + " have been confirmed. View your QR pass in My Tickets.",
                    "/my-tickets"
            );

            return mapToBookingResponse(saved);
        }

        // Paid Ticket Branch
        booking.setStatus(BookingStatus.PENDING);
        MeetupBooking saved = bookingRepository.save(booking);

        // Initialize payment gateway order
        MeetupPayment payment = paymentGateway.createPaymentOrder(saved);
        MeetupPayment savedPayment = paymentRepository.save(payment);
        saved.getPayments().add(savedPayment);

        return mapToBookingResponse(saved);
    }

    @Override
    @Transactional
    public MeetupBookingResponse verifyPayment(Long userId, String bookingReference, VerifyPaymentRequest request) {
        MeetupBooking booking = bookingRepository.findByBookingReference(bookingReference)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + bookingReference));

        // Ownership check
        if (!booking.getUser().getId().equals(userId)) {
            throw new ForbiddenException("You are not authorized to verify this booking");
        }

        // Idempotency: If already confirmed, return existing tickets without duplicating
        if (booking.getStatus() == BookingStatus.CONFIRMED) {
            return mapToBookingResponse(booking);
        }

        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new BadRequestException("Booking is not pending verification (Status: " + booking.getStatus() + ")");
        }

        if (booking.getReservationExpiresAt() != null && LocalDateTime.now().isAfter(booking.getReservationExpiresAt())) {
            throw new BadRequestException("Your 15-minute checkout reservation has expired. Please initiate a new booking.");
        }

        // Verify cryptographic signature / status with gateway
        boolean verified = paymentGateway.verifySignature(booking, request);
        if (!verified) {
            throw new BadRequestException("Payment verification failed. Invalid gateway signature or transaction reference.");
        }

        // Transition booking to CONFIRMED
        booking.setStatus(BookingStatus.CONFIRMED);
        booking.setReservationExpiresAt(null);
        MeetupBooking saved = bookingRepository.save(booking);

        // Update payment record
        List<MeetupPayment> payments = paymentRepository.findByBookingId(saved.getId());
        MeetupPayment payment = payments.isEmpty() ? new MeetupPayment() : payments.get(0);
        payment.setBooking(saved);
        payment.setAmount(saved.getTotalAmount());
        payment.setCurrency(saved.getCurrency());
        if (payment.getPaymentReference() == null) {
            payment.setPaymentReference("AMR-PAY-" + System.currentTimeMillis() + "-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase());
        }
        payment.setProvider(request.getProvider() != null ? request.getProvider() : "RAZORPAY");
        payment.setProviderOrderId(request.getProviderOrderId());
        payment.setProviderPaymentId(request.getProviderPaymentId());
        payment.setProviderSignature(request.getProviderSignature());
        payment.setCustomerReference(request.getCustomerReference());
        payment.setStatus(MeetupPaymentStatus.SUCCESS);
        payment.setVerifiedAt(LocalDateTime.now());
        paymentRepository.save(payment);

        // Generate verified digital tickets
        List<MeetupTicket> tickets = issueDigitalTickets(saved);
        saved.setTickets(tickets);

        // Notify member
        sendNotification(
                saved.getUser(),
                "MEETUP_BOOKING_CONFIRMED",
                "Tickets Confirmed: " + saved.getMeetup().getTitle(),
                "Payment of " + saved.getCurrency() + " " + saved.getTotalAmount() + " verified! Your " + saved.getQuantity() + " QR pass(es) are ready.",
                "/my-tickets"
        );

        return mapToBookingResponse(saved);
    }

    @Override
    @Transactional
    public MeetupBookingResponse cancelBooking(Long userId, String bookingReference, String reason) {
        MeetupBooking booking = bookingRepository.findByBookingReference(bookingReference)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + bookingReference));

        if (!booking.getUser().getId().equals(userId)) {
            throw new ForbiddenException("Unauthorized to cancel this booking");
        }

        if (booking.getStatus() == BookingStatus.CANCELLED) {
            return mapToBookingResponse(booking);
        }

        if (booking.getStatus() != BookingStatus.CONFIRMED && booking.getStatus() != BookingStatus.PENDING) {
            throw new BadRequestException("Booking cannot be cancelled in its current status: " + booking.getStatus());
        }

        Meetup meetup = booking.getMeetup();
        if (LocalDateTime.now().isAfter(meetup.getStartDateTime())) {
            throw new BadRequestException("Cannot cancel tickets for an event that has already commenced");
        }

        booking.setStatus(BookingStatus.CANCELLED);
        booking.setCancellationReason(reason != null ? reason : "Cancelled by member");
        booking.setCancelledAt(LocalDateTime.now());
        MeetupBooking saved = bookingRepository.save(booking);

        // Cancel issued tickets
        List<MeetupTicket> tickets = ticketRepository.findByBookingId(saved.getId());
        for (MeetupTicket t : tickets) {
            if (t.getStatus() == TicketStatus.VALID) {
                t.setStatus(TicketStatus.CANCELLED);
                ticketRepository.save(t);
            }
        }

        // Replenish inventory
        meetupRepository.incrementCapacity(meetup.getId(), saved.getQuantity());
        ticketTypeRepository.incrementAvailableQuantity(saved.getTicketType().getId(), saved.getQuantity());

        // Queue refund record if paid
        if (saved.getTotalAmount().compareTo(BigDecimal.ZERO) > 0) {
            MeetupRefund refund = new MeetupRefund();
            refund.setBooking(saved);
            refund.setRefundAmount(saved.getTotalAmount());
            refund.setCurrency(saved.getCurrency());
            refund.setReason(reason != null ? reason : "Member requested cancellation");
            refund.setStatus("PENDING");
            refundRepository.save(refund);
        }

        sendNotification(
                saved.getUser(),
                "MEETUP_CANCELLED",
                "Booking Cancelled: " + meetup.getTitle(),
                "Your booking " + saved.getBookingReference() + " has been cancelled.",
                "/my-tickets"
        );

        return mapToBookingResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public MeetupBookingResponse getBookingByReference(Long userId, String bookingReference) {
        MeetupBooking booking = bookingRepository.findByBookingReference(bookingReference)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + bookingReference));

        if (!booking.getUser().getId().equals(userId)) {
            throw new ForbiddenException("Unauthorized to view this booking");
        }

        return mapToBookingResponse(booking);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<MeetupBookingResponse> getUserBookings(Long userId, Pageable pageable) {
        return bookingRepository.findByUserIdPaged(userId, pageable)
                .map(this::mapToBookingResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<MeetupTicketResponse> getUserTickets(Long userId, Pageable pageable) {
        return ticketRepository.findByUserIdPaged(userId, pageable)
                .map(this::mapToTicketResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public MeetupTicketResponse getTicketByNumber(Long userId, String ticketNumber) {
        MeetupTicket ticket = ticketRepository.findByTicketNumber(ticketNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket not found: " + ticketNumber));

        if (!ticket.getUser().getId().equals(userId)) {
            throw new ForbiddenException("Unauthorized to view this ticket");
        }

        return mapToTicketResponse(ticket);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // 6. QR CHECK-IN & ATTENDEE MANAGEMENT (ADMIN / STAFF)
    // ─────────────────────────────────────────────────────────────────────────

    @Override
    @Transactional
    public CheckInResponse checkInTicket(Long operatorUserId, Long meetupId, CheckInRequest request) {
        User operator = userRepository.findById(operatorUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Operator user not found: " + operatorUserId));

        Meetup meetup = meetupRepository.findById(meetupId)
                .orElseThrow(() -> new ResourceNotFoundException("Meetup not found: " + meetupId));

        MeetupTicket ticket = null;
        if (request.getQrPayload() != null && !request.getQrPayload().isBlank()) {
            ticket = ticketRepository.findByQrPayload(request.getQrPayload().trim()).orElse(null);
        }
        if (ticket == null && request.getTicketNumber() != null && !request.getTicketNumber().isBlank()) {
            ticket = ticketRepository.findByTicketNumber(request.getTicketNumber().trim().toUpperCase()).orElse(null);
        }

        if (ticket == null) {
            return new CheckInResponse(false, "NOT_FOUND", "Ticket credential not found or unrecognized",
                    request.getTicketNumber(), null, null, meetup.getTitle(), null, null, operator.getEmail());
        }

        // Verify ticket belongs to this meetup
        if (!ticket.getMeetup().getId().equals(meetupId)) {
            checkInLogRepository.save(new MeetupCheckInLog(ticket, meetup, operator, request.getMethod(), "INVALID_MEETUP", "Ticket belongs to a different meetup"));
            return new CheckInResponse(false, "INVALID_MEETUP", "Ticket is for '" + ticket.getMeetup().getTitle() + "', not this event",
                    ticket.getTicketNumber(), ticket.getAttendeeName(), ticket.getAttendeeEmail(), meetup.getTitle(),
                    ticket.getTicketType().getName(), null, operator.getEmail());
        }

        // Verify ticket status
        if (ticket.getStatus() == TicketStatus.CHECKED_IN) {
            checkInLogRepository.save(new MeetupCheckInLog(ticket, meetup, operator, request.getMethod(), "ALREADY_CHECKED_IN", "Duplicate scan detected"));
            return new CheckInResponse(false, "ALREADY_CHECKED_IN", "Ticket was already checked in at " + ticket.getCheckedInAt(),
                    ticket.getTicketNumber(), ticket.getAttendeeName(), ticket.getAttendeeEmail(), meetup.getTitle(),
                    ticket.getTicketType().getName(), ticket.getCheckedInAt(), operator.getEmail());
        }

        if (ticket.getStatus() == TicketStatus.CANCELLED) {
            checkInLogRepository.save(new MeetupCheckInLog(ticket, meetup, operator, request.getMethod(), "CANCELLED_TICKET", "Ticket was cancelled"));
            return new CheckInResponse(false, "CANCELLED", "Ticket admission has been cancelled",
                    ticket.getTicketNumber(), ticket.getAttendeeName(), ticket.getAttendeeEmail(), meetup.getTitle(),
                    ticket.getTicketType().getName(), null, operator.getEmail());
        }

        if (ticket.getStatus() == TicketStatus.REFUNDED) {
            checkInLogRepository.save(new MeetupCheckInLog(ticket, meetup, operator, request.getMethod(), "REFUNDED_TICKET", "Ticket was refunded"));
            return new CheckInResponse(false, "REFUNDED", "Ticket has been refunded and is no longer valid",
                    ticket.getTicketNumber(), ticket.getAttendeeName(), ticket.getAttendeeEmail(), meetup.getTitle(),
                    ticket.getTicketType().getName(), null, operator.getEmail());
        }

        // Atomic check-in transition
        LocalDateTime now = LocalDateTime.now();
        ticket.setStatus(TicketStatus.CHECKED_IN);
        ticket.setCheckedInAt(now);
        ticket.setCheckedInBy(operator);
        MeetupTicket savedTicket = ticketRepository.save(ticket);

        checkInLogRepository.save(new MeetupCheckInLog(savedTicket, meetup, operator, request.getMethod(), "SUCCESS", "Valid entry"));

        return new CheckInResponse(
                true,
                "SUCCESS",
                "Admission Verified! Welcome " + savedTicket.getAttendeeName(),
                savedTicket.getTicketNumber(),
                savedTicket.getAttendeeName(),
                savedTicket.getAttendeeEmail(),
                meetup.getTitle(),
                savedTicket.getTicketType().getName(),
                now,
                operator.getEmail()
        );
    }

    @Override
    @Transactional(readOnly = true)
    public Page<AttendeeResponse> getMeetupAttendees(Long meetupId, TicketStatus status, String search, Pageable pageable) {
        Page<MeetupTicket> page = ticketRepository.findAttendeesFiltered(
                meetupId,
                status,
                (search != null && !search.isBlank()) ? search.trim() : null,
                pageable
        );

        return page.map(t -> {
            AttendeeResponse resp = new AttendeeResponse();
            resp.setTicketId(t.getId());
            resp.setTicketNumber(t.getTicketNumber());
            resp.setBookingReference(t.getBooking().getBookingReference());
            resp.setAttendeeName(t.getAttendeeName());
            resp.setAttendeeEmail(t.getAttendeeEmail());
            resp.setTicketTypeName(t.getTicketType().getName());
            resp.setBookingStatus(t.getBooking().getStatus());
            resp.setUnitPrice(t.getTicketType().getPrice());
            resp.setCurrency(t.getTicketType().getCurrency());
            resp.setPurchasedAt(t.getCreatedAt());
            resp.setTicketStatus(t.getStatus());
            resp.setCheckedInAt(t.getCheckedInAt());
            resp.setCheckedInByEmail(t.getCheckedInBy() != null ? t.getCheckedInBy().getEmail() : null);
            return resp;
        });
    }

    @Override
    @Transactional
    public MeetupBookingResponse processAdminRefund(Long adminUserId, String bookingReference, RefundBookingRequest request) {
        User admin = userRepository.findById(adminUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Admin user not found: " + adminUserId));

        MeetupBooking booking = bookingRepository.findByBookingReference(bookingReference)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + bookingReference));

        if (booking.getStatus() == BookingStatus.REFUNDED) {
            return mapToBookingResponse(booking);
        }

        BigDecimal refundAmount = request.getAmount() != null ? request.getAmount() : booking.getTotalAmount();

        List<MeetupPayment> payments = paymentRepository.findByBookingId(booking.getId());
        MeetupPayment successfulPayment = payments.stream()
                .filter(p -> p.getStatus() == MeetupPaymentStatus.SUCCESS)
                .findFirst()
                .orElse(null);

        // Execute real refund with gateway if this is a paid confirmed booking
        if (booking.getTotalAmount().compareTo(BigDecimal.ZERO) > 0 && successfulPayment != null && paymentGateway != null) {
            boolean refundSuccess = paymentGateway.processRefund(booking, successfulPayment, refundAmount, request.getReason());
            if (!refundSuccess) {
                throw new com.letsmeet.exception.PaymentGatewayException("Provider failed to process refund for booking " + bookingReference);
            }
            successfulPayment.setStatus(MeetupPaymentStatus.REFUNDED);
            paymentRepository.save(successfulPayment);
        }

        booking.setStatus(BookingStatus.REFUNDED);
        MeetupBooking saved = bookingRepository.save(booking);

        // Invalidate tickets
        List<MeetupTicket> tickets = ticketRepository.findByBookingId(saved.getId());
        for (MeetupTicket t : tickets) {
            t.setStatus(TicketStatus.REFUNDED);
            ticketRepository.save(t);
        }

        // Record refund
        MeetupRefund refund = new MeetupRefund();
        refund.setBooking(saved);
        refund.setPayment(successfulPayment);
        refund.setRefundAmount(refundAmount);
        refund.setCurrency(saved.getCurrency());
        refund.setReason(request.getReason());
        refund.setStatus("SUCCESS");
        refund.setProcessedBy(admin);
        refund.setCompletedAt(LocalDateTime.now());
        refundRepository.save(refund);

        sendNotification(
                saved.getUser(),
                "MEETUP_REFUNDED",
                "Refund Processed: " + saved.getMeetup().getTitle(),
                "Your refund of " + saved.getCurrency() + " " + refundAmount + " has been processed.",
                "/my-tickets"
        );

        return mapToBookingResponse(saved);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // 7. CLEANUP / INVENTORY EXPIRATION CRON
    // ─────────────────────────────────────────────────────────────────────────

    @Override
    @Scheduled(fixedRate = 60000) // Runs every minute
    @Transactional
    public void releaseExpiredReservations() {
        LocalDateTime now = LocalDateTime.now();
        List<MeetupBooking> expired = bookingRepository.findByStatusAndReservationExpiresAtBefore(BookingStatus.PENDING, now);
        for (MeetupBooking b : expired) {
            b.setStatus(BookingStatus.EXPIRED);
            bookingRepository.save(b);

            // Return reserved seats to inventory
            meetupRepository.incrementCapacity(b.getMeetup().getId(), b.getQuantity());
            ticketTypeRepository.incrementAvailableQuantity(b.getTicketType().getId(), b.getQuantity());

            log.info("Released expired reservation for booking {} ({} seats restored to meetup {})",
                    b.getBookingReference(), b.getQuantity(), b.getMeetup().getId());
        }
    }

    // ─────────────────────────────────────────────────────────────────────────
    // INTERNAL HELPERS
    // ─────────────────────────────────────────────────────────────────────────

    private List<MeetupTicket> issueDigitalTickets(MeetupBooking booking) {
        List<MeetupTicket> tickets = new ArrayList<>();
        int year = Year.now().getValue();

        for (int i = 1; i <= booking.getQuantity(); i++) {
            MeetupTicket ticket = new MeetupTicket();
            ticket.setBooking(booking);
            ticket.setMeetup(booking.getMeetup());
            ticket.setTicketType(booking.getTicketType());
            ticket.setUser(booking.getUser());
            ticket.setTicketNumber("AMR-TK-" + year + "-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
            ticket.setQrPayload("LETSMEET-PASS-" + UUID.randomUUID().toString());
            ticket.setStatus(TicketStatus.VALID);
            ticket.setAttendeeName(booking.getAttendeeName() != null ? booking.getAttendeeName() : booking.getUser().getFullName());
            ticket.setAttendeeEmail(booking.getAttendeeEmail() != null ? booking.getAttendeeEmail() : booking.getUser().getEmail());

            tickets.add(ticketRepository.save(ticket));
        }

        return tickets;
    }

    private void validateMeetupDates(LocalDateTime start, LocalDateTime end, LocalDateTime deadline) {
        if (end.isBefore(start)) {
            throw new BadRequestException("Event end date & time must be after start date & time");
        }
        if (deadline.isAfter(start)) {
            throw new BadRequestException("Registration deadline cannot be after event start time");
        }
    }

    private String generateBookingReference() {
        return "AMR-BK-" + System.currentTimeMillis() + "-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
    }

    private String generateUniqueSlug(String customSlug, String title) {
        String base = (customSlug != null && !customSlug.isBlank()) ? customSlug.trim() : title.trim();
        String slug = Pattern.compile("[^a-z0-9]+").matcher(base.toLowerCase()).replaceAll("-")
                .replaceAll("^-|-$", "");
        if (slug.isBlank()) slug = "meetup-" + System.currentTimeMillis();

        String finalSlug = slug;
        int counter = 1;
        while (meetupRepository.existsBySlug(finalSlug)) {
            finalSlug = slug + "-" + counter++;
        }
        return finalSlug;
    }

    private void sendNotification(User user, String type, String title, String message, String link) {
        if (notificationRepository != null && user != null) {
            try {
                notificationRepository.save(new Notification(user, type, title, message, link));
            } catch (Exception e) {
                log.error("Failed to persist notification for user {}", user.getId(), e);
            }
        }
    }

    // ─────────────────────────────────────────────────────────────────────────
    // DTO MAPPERS
    // ─────────────────────────────────────────────────────────────────────────

    private MeetupSummaryResponse mapToSummaryResponse(Meetup m) {
        MeetupSummaryResponse r = new MeetupSummaryResponse();
        r.setId(m.getId());
        r.setSlug(m.getSlug());
        r.setTitle(m.getTitle());
        r.setCategoryCode(m.getCategoryCode());
        categoryRepository.findByCode(m.getCategoryCode()).ifPresent(c -> r.setCategoryName(c.getName()));
        r.setSubcategory(m.getSubcategory());
        r.setShortSummary(m.getShortSummary());
        r.setCoverImageUrl(m.getCoverImageUrl());
        r.setCity(m.getCity());
        r.setVenueName(m.getVenueName());
        r.setStartDateTime(m.getStartDateTime());
        r.setEndDateTime(m.getEndDateTime());
        r.setTimezone(m.getTimezone());
        r.setStatus(m.getStatus());
        r.setTotalCapacity(m.getTotalCapacity());
        r.setRemainingCapacity(m.getRemainingCapacity());
        r.setSoldOut(m.getRemainingCapacity() <= 0 || m.getStatus() == MeetupStatus.SOLD_OUT);

        List<MeetupTicketType> types = ticketTypeRepository.findByMeetupIdAndIsActiveTrueOrderBySortOrderAsc(m.getId());
        if (!types.isEmpty()) {
            BigDecimal min = types.stream().map(MeetupTicketType::getPrice).min(BigDecimal::compareTo).orElse(BigDecimal.ZERO);
            BigDecimal max = types.stream().map(MeetupTicketType::getPrice).max(BigDecimal::compareTo).orElse(BigDecimal.ZERO);
            r.setMinPrice(min);
            r.setMaxPrice(max);
            r.setFree(min.compareTo(BigDecimal.ZERO) == 0 && max.compareTo(BigDecimal.ZERO) == 0);
        } else {
            r.setMinPrice(BigDecimal.ZERO);
            r.setMaxPrice(BigDecimal.ZERO);
            r.setFree(true);
        }

        return r;
    }

    private MeetupDetailResponse mapToDetailResponse(Meetup m) {
        MeetupDetailResponse r = new MeetupDetailResponse();
        r.setId(m.getId());
        r.setSlug(m.getSlug());
        r.setTitle(m.getTitle());
        r.setCategoryCode(m.getCategoryCode());
        categoryRepository.findByCode(m.getCategoryCode()).ifPresent(c -> r.setCategoryName(c.getName()));
        r.setSubcategory(m.getSubcategory());
        r.setShortSummary(m.getShortSummary());
        r.setDescription(m.getDescription());
        r.setCoverImageUrl(m.getCoverImageUrl());
        r.setGalleryImages(m.getGalleryImages());
        r.setAgenda(m.getAgenda());
        r.setRules(m.getRules());
        r.setCity(m.getCity());
        r.setVenueName(m.getVenueName());
        r.setVenueAddress(m.getVenueAddress());
        r.setMapLink(m.getMapLink());
        r.setMeetingInstructions(m.getMeetingInstructions());
        r.setStartDateTime(m.getStartDateTime());
        r.setEndDateTime(m.getEndDateTime());
        r.setTimezone(m.getTimezone());
        r.setRegistrationDeadline(m.getRegistrationDeadline());
        r.setTotalCapacity(m.getTotalCapacity());
        r.setRemainingCapacity(m.getRemainingCapacity());
        r.setMinAge(m.getMinAge());
        r.setMaxAge(m.getMaxAge());
        r.setAccessibilityInfo(m.getAccessibilityInfo());
        r.setContactInfo(m.getContactInfo());
        r.setCancellationPolicy(m.getCancellationPolicy());
        r.setStatus(m.getStatus());
        r.setPublishedAt(m.getPublishedAt());
        r.setSoldOut(m.getRemainingCapacity() <= 0 || m.getStatus() == MeetupStatus.SOLD_OUT);
        r.setRegistrationClosed(LocalDateTime.now().isAfter(m.getRegistrationDeadline()) || LocalDateTime.now().isAfter(m.getEndDateTime()));

        List<MeetupTicketType> types = ticketTypeRepository.findByMeetupIdOrderBySortOrderAsc(m.getId());
        r.setTicketTypes(types.stream().map(this::mapToTicketTypeResponse).collect(Collectors.toList()));
        return r;
    }

    private MeetupTicketTypeResponse mapToTicketTypeResponse(MeetupTicketType t) {
        MeetupTicketTypeResponse r = new MeetupTicketTypeResponse();
        r.setId(t.getId());
        r.setMeetupId(t.getMeetup().getId());
        r.setName(t.getName());
        r.setDescription(t.getDescription());
        r.setPrice(t.getPrice());
        r.setCurrency(t.getCurrency());
        r.setTotalQuantity(t.getTotalQuantity());
        r.setAvailableQuantity(t.getAvailableQuantity());
        r.setSalesStartTime(t.getSalesStartTime());
        r.setSalesEndTime(t.getSalesEndTime());
        r.setPerUserLimit(t.getPerUserLimit());
        r.setIsActive(t.getIsActive());
        r.setTaxPercentage(t.getTaxPercentage());
        r.setSortOrder(t.getSortOrder());
        r.setSoldOut(t.getAvailableQuantity() <= 0);
        LocalDateTime now = LocalDateTime.now();
        boolean afterStart = t.getSalesStartTime() == null || now.isAfter(t.getSalesStartTime());
        boolean beforeEnd = t.getSalesEndTime() == null || now.isBefore(t.getSalesEndTime());
        r.setAvailable(t.getIsActive() && t.getAvailableQuantity() > 0 && afterStart && beforeEnd);
        return r;
    }

    private MeetupBookingResponse mapToBookingResponse(MeetupBooking b) {
        MeetupBookingResponse r = new MeetupBookingResponse();
        r.setId(b.getId());
        r.setBookingReference(b.getBookingReference());
        r.setMeetupId(b.getMeetup().getId());
        r.setMeetupSlug(b.getMeetup().getSlug());
        r.setMeetupTitle(b.getMeetup().getTitle());
        r.setMeetupCoverImageUrl(b.getMeetup().getCoverImageUrl());
        r.setMeetupStartDateTime(b.getMeetup().getStartDateTime());
        r.setMeetupEndDateTime(b.getMeetup().getEndDateTime());
        r.setMeetupVenueName(b.getMeetup().getVenueName());
        r.setMeetupVenueAddress(b.getMeetup().getVenueAddress());
        r.setMeetupCity(b.getMeetup().getCity());
        r.setTicketTypeId(b.getTicketType().getId());
        r.setTicketTypeName(b.getTicketType().getName());
        r.setQuantity(b.getQuantity());
        r.setUnitPrice(b.getUnitPrice());
        r.setSubtotalAmount(b.getSubtotalAmount());
        r.setTaxAmount(b.getTaxAmount());
        r.setTotalAmount(b.getTotalAmount());
        r.setCurrency(b.getCurrency());
        r.setStatus(b.getStatus());
        r.setReservationExpiresAt(b.getReservationExpiresAt());
        r.setAttendeeName(b.getAttendeeName());
        r.setAttendeeEmail(b.getAttendeeEmail());
        r.setCustomerNotes(b.getCustomerNotes());
        r.setCreatedAt(b.getCreatedAt());

        List<MeetupTicket> tickets = ticketRepository.findByBookingId(b.getId());
        r.setTickets(tickets.stream().map(this::mapToTicketResponse).collect(Collectors.toList()));

        List<MeetupPayment> payments = paymentRepository.findByBookingId(b.getId());
        if (!payments.isEmpty()) {
            MeetupPayment p = payments.get(0);
            MeetupPaymentResponse pr = new MeetupPaymentResponse();
            pr.setId(p.getId());
            pr.setPaymentReference(p.getPaymentReference());
            pr.setBookingReference(b.getBookingReference());
            pr.setAmount(p.getAmount());
            pr.setCurrency(p.getCurrency());
            pr.setProvider(p.getProvider());
            pr.setProviderOrderId(p.getProviderOrderId());
            pr.setProviderPaymentId(p.getProviderPaymentId());
            pr.setStatus(p.getStatus());
            pr.setCustomerReference(p.getCustomerReference());
            pr.setVerifiedAt(p.getVerifiedAt());
            pr.setFailureReason(p.getFailureReason());
            if (paymentGateway instanceof com.letsmeet.service.payment.RazorpayPaymentGateway rpg) {
                pr.setKeyId(rpg.getKeyId());
            }
            r.setPayment(pr);
        }

        return r;
    }

    private MeetupTicketResponse mapToTicketResponse(MeetupTicket t) {
        MeetupTicketResponse r = new MeetupTicketResponse();
        r.setId(t.getId());
        r.setTicketNumber(t.getTicketNumber());
        r.setBookingReference(t.getBooking().getBookingReference());
        r.setMeetupId(t.getMeetup().getId());
        r.setMeetupSlug(t.getMeetup().getSlug());
        r.setMeetupTitle(t.getMeetup().getTitle());
        r.setMeetupCoverImageUrl(t.getMeetup().getCoverImageUrl());
        r.setMeetupStartDateTime(t.getMeetup().getStartDateTime());
        r.setMeetupEndDateTime(t.getMeetup().getEndDateTime());
        r.setMeetupVenueName(t.getMeetup().getVenueName());
        r.setMeetupVenueAddress(t.getMeetup().getVenueAddress());
        r.setMeetupCity(t.getMeetup().getCity());
        r.setTicketTypeId(t.getTicketType().getId());
        r.setTicketTypeName(t.getTicketType().getName());
        r.setAttendeeName(t.getAttendeeName());
        r.setAttendeeEmail(t.getAttendeeEmail());
        r.setQrPayload(t.getQrPayload());
        r.setStatus(t.getStatus());
        r.setCheckedInAt(t.getCheckedInAt());
        r.setCreatedAt(t.getCreatedAt());
        return r;
    }
}
