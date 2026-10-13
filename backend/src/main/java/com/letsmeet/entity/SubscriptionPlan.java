package com.letsmeet.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "subscription_plans")
public class SubscriptionPlan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String code; // FREE, PLUS, PREMIUM, ELITE

    @Column(nullable = false, length = 100)
    private String name;

    @Column(name = "monthly_price", nullable = false, precision = 10, scale = 2)
    private BigDecimal monthlyPrice;

    @Column(name = "annual_price", nullable = false, precision = 10, scale = 2)
    private BigDecimal annualPrice;

    @Column(name = "max_daily_likes", nullable = false)
    private Integer maxDailyLikes;

    @Column(name = "has_photo_shield")
    private Boolean hasPhotoShield = true;

    @Column(name = "has_read_receipts")
    private Boolean hasReadReceipts = false;

    @Column(name = "has_concierge_service")
    private Boolean hasConciergeService = false;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public SubscriptionPlan() {}

    public SubscriptionPlan(String code, String name, BigDecimal monthlyPrice, BigDecimal annualPrice, Integer maxDailyLikes) {
        this.code = code;
        this.name = name;
        this.monthlyPrice = monthlyPrice;
        this.annualPrice = annualPrice;
        this.maxDailyLikes = maxDailyLikes;
    }

    public SubscriptionPlan(String name, String description, BigDecimal price, String billingCycle, int maxDailyProfiles, int maxDailyLikes, boolean readReceipts, boolean concierge) {
        this.code = name.toUpperCase().replace(" ", "_");
        this.name = name;
        this.monthlyPrice = price;
        this.annualPrice = price.multiply(new BigDecimal("10"));
        this.maxDailyLikes = maxDailyLikes;
        this.hasReadReceipts = readReceipts;
        this.hasConciergeService = concierge;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public BigDecimal getMonthlyPrice() { return monthlyPrice; }
    public void setMonthlyPrice(BigDecimal monthlyPrice) { this.monthlyPrice = monthlyPrice; }

    public BigDecimal getAnnualPrice() { return annualPrice; }
    public void setAnnualPrice(BigDecimal annualPrice) { this.annualPrice = annualPrice; }

    public Integer getMaxDailyLikes() { return maxDailyLikes; }
    public void setMaxDailyLikes(Integer maxDailyLikes) { this.maxDailyLikes = maxDailyLikes; }

    public Boolean getHasPhotoShield() { return hasPhotoShield; }
    public void setHasPhotoShield(Boolean hasPhotoShield) { this.hasPhotoShield = hasPhotoShield; }

    public Boolean getHasReadReceipts() { return hasReadReceipts; }
    public void setHasReadReceipts(Boolean hasReadReceipts) { this.hasReadReceipts = hasReadReceipts; }

    public Boolean getHasConciergeService() { return hasConciergeService; }
    public void setHasConciergeService(Boolean hasConciergeService) { this.hasConciergeService = hasConciergeService; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
