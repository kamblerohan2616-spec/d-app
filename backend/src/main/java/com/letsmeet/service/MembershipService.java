package com.letsmeet.service;

import com.letsmeet.dto.request.SubscribeRequest;
import com.letsmeet.dto.response.SubscriptionResponse;
import com.letsmeet.entity.Payment;
import com.letsmeet.entity.Subscription;
import com.letsmeet.entity.SubscriptionPlan;
import com.letsmeet.entity.User;
import com.letsmeet.entity.enums.PaymentStatus;
import com.letsmeet.exception.BadRequestException;
import com.letsmeet.exception.ResourceNotFoundException;
import com.letsmeet.repository.PaymentRepository;
import com.letsmeet.repository.SubscriptionPlanRepository;
import com.letsmeet.repository.SubscriptionRepository;
import com.letsmeet.repository.UserProfileRepository;
import com.letsmeet.repository.UserRepository;
import com.letsmeet.entity.UserProfile;
import com.letsmeet.entity.enums.Gender;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class MembershipService {

    private final SubscriptionPlanRepository planRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final UserRepository userRepository;
    private final PaymentRepository paymentRepository;
    private final PaymentService paymentService;

    @org.springframework.beans.factory.annotation.Autowired(required = false)
    private UserProfileRepository profileRepository;

    @org.springframework.beans.factory.annotation.Value("${app.payment.currency:INR}")
    private String paymentCurrency = "INR";

    @org.springframework.beans.factory.annotation.Autowired(required = false)
    private com.letsmeet.service.payment.RazorpayClientService razorpayClientService;

    @org.springframework.beans.factory.annotation.Autowired
    public MembershipService(SubscriptionPlanRepository planRepository,
                             SubscriptionRepository subscriptionRepository,
                             UserRepository userRepository,
                             PaymentRepository paymentRepository,
                             PaymentService paymentService,
                             @org.springframework.beans.factory.annotation.Autowired(required = false) UserProfileRepository profileRepository,
                             @org.springframework.beans.factory.annotation.Autowired(required = false) com.letsmeet.service.payment.RazorpayClientService razorpayClientService) {
        this.planRepository = planRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.userRepository = userRepository;
        this.paymentRepository = paymentRepository;
        this.paymentService = paymentService;
        this.profileRepository = profileRepository;
        this.razorpayClientService = razorpayClientService;
    }

    public void setProfileRepository(UserProfileRepository profileRepository) {
        this.profileRepository = profileRepository;
    }

    @Transactional(readOnly = true)
    public List<SubscriptionPlan> getPlans() {
        List<SubscriptionPlan> active = planRepository.findByIsActiveTrueAndIsPublicTrueOrderByDisplayOrderAsc();
        if (active != null && !active.isEmpty()) {
            return active;
        }
        return planRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<SubscriptionPlan> getPlansForUser(Long userId) {
        List<SubscriptionPlan> plans = getPlans();
        if (userId == null) {
            return plans;
        }

        UserProfile profile = profileRepository != null
                ? profileRepository.findByUserId(userId).orElse(null)
                : null;
        Gender gender = profile != null ? profile.getGender() : null;

        // Apply tailored gender pricing so UI receives the exact payable price for their gender
        return plans.stream().map(p -> {
            if (BigDecimal.ZERO.compareTo(p.getMonthlyPrice() != null ? p.getMonthlyPrice() : BigDecimal.ZERO) == 0) {
                return p;
            }
            SubscriptionPlan copy = new SubscriptionPlan();
            copy.setId(p.getId());
            copy.setCode(p.getCode());
            copy.setName(p.getName());
            copy.setDescription(p.getDescription());
            copy.setDurationDays(p.getDurationDays());
            copy.setBillingCycle(p.getBillingCycle());
            copy.setMaxDailyLikes(p.getMaxDailyLikes());
            copy.setMaxDailyProfiles(p.getMaxDailyProfiles());
            copy.setIsActive(p.getIsActive());
            copy.setIsPublic(p.getIsPublic());
            copy.setDisplayOrder(p.getDisplayOrder());
            copy.setIsFeatured(p.getIsFeatured());
            copy.setHasPhotoShield(p.getHasPhotoShield());
            copy.setHasReadReceipts(p.getHasReadReceipts());
            copy.setHasConciergeService(p.getHasConciergeService());
            copy.setHasPriorityMatching(p.getHasPriorityMatching());
            copy.setFeatures(p.getFeatures());
            copy.setFemaleMonthlyPrice(p.getFemaleMonthlyPrice());
            copy.setFemaleAnnualPrice(p.getFemaleAnnualPrice());

            if (gender == Gender.FEMALE) {
                copy.setMonthlyPrice(p.getFemaleMonthlyPrice());
                copy.setAnnualPrice(p.getFemaleAnnualPrice());
            } else {
                copy.setMonthlyPrice(p.getMonthlyPrice());
                copy.setAnnualPrice(p.getAnnualPrice());
            }
            return copy;
        }).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public SubscriptionResponse getCurrentSubscription(Long userId) {
        Optional<Subscription> activeOpt = subscriptionRepository.findActiveSubscription(userId, LocalDateTime.now());

        if (activeOpt.isPresent()) {
            return mapToSubscriptionResponse(activeOpt.get());
        }

        // Return free explorer plan if no paid subscription active
        SubscriptionPlan freePlan = planRepository.findByCode("FREE")
                .orElseGet(() -> planRepository.findAll().stream().findFirst().orElse(null));

        SubscriptionResponse response = new SubscriptionResponse();
        if (freePlan != null) {
            response.setPlanId(freePlan.getId());
            response.setPlanName(freePlan.getName());
            response.setPlanCode(freePlan.getCode());
            response.setPrice(BigDecimal.ZERO);
        } else {
            response.setPlanName("The Explorer");
            response.setPlanCode("FREE");
            response.setPrice(BigDecimal.ZERO);
        }
        response.setStatus("ACTIVE");
        response.setActive(true);
        response.setCurrentPeriodStart(LocalDateTime.now().minusDays(30));
        response.setCurrentPeriodEnd(LocalDateTime.now().plusYears(10));
        return response;
    }

    @Transactional
    public SubscriptionResponse subscribe(Long userId, SubscribeRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        SubscriptionPlan plan = null;
        if (request != null && request.getPlanId() != null) {
            plan = planRepository.findById(request.getPlanId()).orElse(null);
        }
        if (plan == null && request != null && request.getPlanCode() != null) {
            plan = planRepository.findByCode(request.getPlanCode().toUpperCase()).orElse(null);
        }
        if (plan == null) {
            plan = planRepository.findByCode("PREMIUM")
                    .orElseThrow(() -> new ResourceNotFoundException("Subscription plan not found"));
        }

        if (Boolean.FALSE.equals(plan.getIsActive())) {
            throw new com.letsmeet.exception.BadRequestException("This plan is currently archived or inactive.");
        }

        UserProfile profile = profileRepository != null
                ? profileRepository.findByUserId(userId).orElse(null)
                : null;
        Gender gender = profile != null ? profile.getGender() : null;

        boolean isAnnual = "ANNUAL".equalsIgnoreCase(request.getBillingCycle());
        BigDecimal price = plan.getEffectivePriceForGender(gender, isAnnual);

        LocalDateTime start = LocalDateTime.now();
        int days = isAnnual ? 365 : (plan.getDurationDays() != null && plan.getDurationDays() > 0 ? plan.getDurationDays() : 30);
        LocalDateTime end = start.plusDays(days);

        // If plan is completely free ($0), activate immediately
        if (price == null || price.compareTo(BigDecimal.ZERO) == 0) {
            subscriptionRepository.findActiveSubscription(userId, LocalDateTime.now()).ifPresent(sub -> {
                sub.setStatus("CANCELLED");
                subscriptionRepository.save(sub);
            });

            Subscription subscription = new Subscription(user, plan, start, end.plusYears(10));
            subscription.setStatus("ACTIVE");
            return mapToSubscriptionResponse(subscriptionRepository.save(subscription));
        }

        // For paid tiers: create subscription in PENDING status. Must be verified before activation.
        Subscription subscription = new Subscription(user, plan, start, end);
        subscription.setStatus("PENDING");
        Subscription saved = subscriptionRepository.save(subscription);

        // Create genuine Razorpay payment order. Never fabricate SUCCESS or fake IDs.
        String currency = (paymentCurrency != null && !paymentCurrency.isBlank()) ? paymentCurrency : "INR";
        Payment payment = paymentService.initiateMembershipOrder(user, saved, price, currency);

        SubscriptionResponse response = mapToSubscriptionResponse(saved);
        if (payment != null) {
            response.setPaymentId(payment.getId());
            response.setProviderOrderId(payment.getProviderOrderId());
            response.setCurrency(payment.getCurrency() != null ? payment.getCurrency() : currency);
            response.setPrice(price);
        }
        if (razorpayClientService != null && razorpayClientService.isConfigured()) {
            response.setKeyId(razorpayClientService.getKeyId());
        }

        return response;
    }

    @Transactional
    public void cancelSubscription(Long userId) {
        Subscription subscription = subscriptionRepository.findActiveSubscription(userId, LocalDateTime.now())
                .orElseThrow(() -> new BadRequestException("No active paid subscription found to cancel."));

        subscription.setStatus("CANCELLED");
        subscriptionRepository.save(subscription);
    }

    private SubscriptionResponse mapToSubscriptionResponse(Subscription sub) {
        SubscriptionResponse res = new SubscriptionResponse();
        res.setId(sub.getId());
        res.setPlanId(sub.getPlan().getId());
        res.setPlanName(sub.getPlan().getName());
        res.setPlanCode(sub.getPlan().getCode());
        res.setStatus(sub.getStatus());
        res.setPrice(sub.getPlan().getMonthlyPrice());
        res.setCurrentPeriodStart(sub.getCurrentPeriodStart());
        res.setCurrentPeriodEnd(sub.getCurrentPeriodEnd());
        res.setActive("ACTIVE".equalsIgnoreCase(sub.getStatus()) &&
                (sub.getCurrentPeriodEnd() == null || sub.getCurrentPeriodEnd().isAfter(LocalDateTime.now())));
        return res;
    }

    @Transactional(readOnly = true)
    public com.letsmeet.dto.response.MembershipStatusResponse getMembershipStatus(Long userId) {
        if (userId == null) {
            return new com.letsmeet.dto.response.MembershipStatusResponse("FREE", "Free Tier", "ANONYMOUS", false, null);
        }

        Optional<Subscription> activeOpt = subscriptionRepository.findActiveSubscription(userId, LocalDateTime.now());
        if (activeOpt.isPresent() && activeOpt.get().getPlan() != null && !"FREE".equalsIgnoreCase(activeOpt.get().getPlan().getCode())) {
            Subscription sub = activeOpt.get();
            return new com.letsmeet.dto.response.MembershipStatusResponse(
                    sub.getPlan().getCode(),
                    sub.getPlan().getName(),
                    sub.getStatus(),
                    true,
                    sub.getCurrentPeriodEnd()
            );
        }

        return new com.letsmeet.dto.response.MembershipStatusResponse("FREE", "Free Tier", "ACTIVE", false, null);
    }
}
