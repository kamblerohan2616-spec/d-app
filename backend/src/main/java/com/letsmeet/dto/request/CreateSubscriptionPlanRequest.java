package com.letsmeet.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import java.math.BigDecimal;

public class CreateSubscriptionPlanRequest {

    @NotBlank(message = "Plan code is required")
    private String code;

    @NotBlank(message = "Plan name is required")
    private String name;

    private String description;

    @NotNull(message = "Monthly price is required")
    @PositiveOrZero(message = "Monthly price must be zero or positive")
    private BigDecimal monthlyPrice;

    private BigDecimal annualPrice;

    private BigDecimal femaleMonthlyPrice;

    private BigDecimal femaleAnnualPrice;

    private Integer durationDays = 30;

    private String billingCycle = "MONTHLY";

    private Integer maxDailyLikes = 10;

    private Integer maxDailyProfiles = 20;

    private Boolean isActive = true;

    private Boolean isPublic = true;

    private Integer displayOrder = 0;

    private Boolean isFeatured = false;

    private Boolean hasPhotoShield = true;

    private Boolean hasReadReceipts = false;

    private Boolean hasConciergeService = false;

    private Boolean hasPriorityMatching = false;

    private String features;

    public CreateSubscriptionPlanRequest() {}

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

    public BigDecimal getFemaleMonthlyPrice() { return femaleMonthlyPrice; }
    public void setFemaleMonthlyPrice(BigDecimal femaleMonthlyPrice) { this.femaleMonthlyPrice = femaleMonthlyPrice; }

    public BigDecimal getFemaleAnnualPrice() { return femaleAnnualPrice; }
    public void setFemaleAnnualPrice(BigDecimal femaleAnnualPrice) { this.femaleAnnualPrice = femaleAnnualPrice; }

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
}
