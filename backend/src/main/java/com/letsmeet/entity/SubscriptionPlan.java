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
    private String code; // FREE, PLUS, PREMIUM, ELITE, etc.

    @Column(nullable = false, length = 100)
    private String name;

    @Column(length = 500)
    private String description;

    @Column(name = "monthly_price", nullable = false, precision = 10, scale = 2)
    private BigDecimal monthlyPrice = BigDecimal.ZERO;

    @Column(name = "annual_price", nullable = false, precision = 10, scale = 2)
    private BigDecimal annualPrice = BigDecimal.ZERO;

    @Column(name = "female_monthly_price", precision = 10, scale = 2)
    private BigDecimal femaleMonthlyPrice = new BigDecimal("99.00");

    @Column(name = "female_annual_price", precision = 10, scale = 2)
    private BigDecimal femaleAnnualPrice = new BigDecimal("990.00");

    @Column(name = "duration_days", nullable = false)
    private Integer durationDays = 30;

    @Column(name = "billing_cycle", nullable = false, length = 50)
    private String billingCycle = "MONTHLY";

    @Column(name = "max_daily_likes", nullable = false)
    private Integer maxDailyLikes = 10;

    @Column(name = "max_daily_profiles", nullable = false)
    private Integer maxDailyProfiles = 20;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;

    @Column(name = "is_public", nullable = false)
    private Boolean isPublic = true;

    @Column(name = "display_order", nullable = false)
    private Integer displayOrder = 0;

    @Column(name = "is_featured", nullable = false)
    private Boolean isFeatured = false;

    @Column(name = "has_photo_shield")
    private Boolean hasPhotoShield = true;

    @Column(name = "has_read_receipts")
    private Boolean hasReadReceipts = false;

    @Column(name = "has_concierge_service")
    private Boolean hasConciergeService = false;

    @Column(name = "has_priority_matching")
    private Boolean hasPriorityMatching = false;

    @Column(columnDefinition = "TEXT")
    private String features;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    public SubscriptionPlan() {}

    public SubscriptionPlan(String code, String name, BigDecimal monthlyPrice, BigDecimal annualPrice, Integer maxDailyLikes) {
        this.code = code;
        this.name = name;
        this.monthlyPrice = monthlyPrice != null ? monthlyPrice : BigDecimal.ZERO;
        this.annualPrice = annualPrice != null ? annualPrice : (monthlyPrice != null ? monthlyPrice.multiply(new BigDecimal("10")) : BigDecimal.ZERO);
        this.maxDailyLikes = maxDailyLikes;
    }

    public SubscriptionPlan(String name, String description, BigDecimal price, String billingCycle, int maxDailyProfiles, int maxDailyLikes, boolean readReceipts, boolean concierge) {
        this.code = name.toUpperCase().replace(" ", "_").replaceAll("[^A-Z0-9_]", "");
        this.name = name;
        this.description = description;
        this.monthlyPrice = price != null ? price : BigDecimal.ZERO;
        this.annualPrice = price != null ? price.multiply(new BigDecimal("10")) : BigDecimal.ZERO;
        this.billingCycle = billingCycle != null ? billingCycle : "MONTHLY";
        this.durationDays = "ANNUAL".equalsIgnoreCase(billingCycle) ? 365 : 30;
        this.maxDailyProfiles = maxDailyProfiles;
        this.maxDailyLikes = maxDailyLikes;
        this.hasReadReceipts = readReceipts;
        this.hasConciergeService = concierge;
    }

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public BigDecimal getMonthlyPrice() { return monthlyPrice; }
    public void setMonthlyPrice(BigDecimal monthlyPrice) { this.monthlyPrice = monthlyPrice; }

    public BigDecimal getAnnualPrice() { return annualPrice; }
    public void setAnnualPrice(BigDecimal annualPrice) { this.annualPrice = annualPrice; }

    public BigDecimal getFemaleMonthlyPrice() {
        return femaleMonthlyPrice != null ? femaleMonthlyPrice : new BigDecimal("99.00");
    }
    public void setFemaleMonthlyPrice(BigDecimal femaleMonthlyPrice) {
        this.femaleMonthlyPrice = femaleMonthlyPrice;
    }

    public BigDecimal getFemaleAnnualPrice() {
        return femaleAnnualPrice != null ? femaleAnnualPrice : new BigDecimal("990.00");
    }
    public void setFemaleAnnualPrice(BigDecimal femaleAnnualPrice) {
        this.femaleAnnualPrice = femaleAnnualPrice;
    }

    public BigDecimal getEffectivePriceForGender(com.letsmeet.entity.enums.Gender gender, boolean isAnnual) {
        if (BigDecimal.ZERO.compareTo(monthlyPrice != null ? monthlyPrice : BigDecimal.ZERO) == 0) {
            return BigDecimal.ZERO;
        }
        if (gender == com.letsmeet.entity.enums.Gender.FEMALE) {
            return isAnnual && femaleAnnualPrice != null && femaleAnnualPrice.compareTo(BigDecimal.ZERO) > 0
                    ? femaleAnnualPrice
                    : (femaleMonthlyPrice != null ? femaleMonthlyPrice : new BigDecimal("99.00"));
        }
        return isAnnual && annualPrice != null && annualPrice.compareTo(BigDecimal.ZERO) > 0
                ? annualPrice
                : (monthlyPrice != null ? monthlyPrice : new BigDecimal("499.00"));
    }

    public Integer getDurationDays() { return durationDays; }
    public void setDurationDays(Integer durationDays) { this.durationDays = durationDays; }

    public String getBillingCycle() { return billingCycle; }
    public void setBillingCycle(String billingCycle) { this.billingCycle = billingCycle; }

    public Integer getMaxDailyLikes() { return maxDailyLikes; }
    public void setMaxDailyLikes(Integer maxDailyLikes) { this.maxDailyLikes = maxDailyLikes; }

    public Integer getMaxDailyProfiles() { return maxDailyProfiles; }
    public void setMaxDailyProfiles(Integer maxDailyProfiles) { this.maxDailyProfiles = maxDailyProfiles; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }

    public Boolean getIsPublic() { return isPublic; }
    public void setIsPublic(Boolean isPublic) { this.isPublic = isPublic; }

    public Integer getDisplayOrder() { return displayOrder; }
    public void setDisplayOrder(Integer displayOrder) { this.displayOrder = displayOrder; }

    public Boolean getIsFeatured() { return isFeatured; }
    public void setIsFeatured(Boolean isFeatured) { this.isFeatured = isFeatured; }

    public Boolean getHasPhotoShield() { return hasPhotoShield; }
    public void setHasPhotoShield(Boolean hasPhotoShield) { this.hasPhotoShield = hasPhotoShield; }

    public Boolean getHasReadReceipts() { return hasReadReceipts; }
    public void setHasReadReceipts(Boolean hasReadReceipts) { this.hasReadReceipts = hasReadReceipts; }

    public Boolean getHasConciergeService() { return hasConciergeService; }
    public void setHasConciergeService(Boolean hasConciergeService) { this.hasConciergeService = hasConciergeService; }

    public Boolean getHasPriorityMatching() { return hasPriorityMatching; }
    public void setHasPriorityMatching(Boolean hasPriorityMatching) { this.hasPriorityMatching = hasPriorityMatching; }

    public String getFeatures() { return features; }
    public void setFeatures(String features) { this.features = features; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
