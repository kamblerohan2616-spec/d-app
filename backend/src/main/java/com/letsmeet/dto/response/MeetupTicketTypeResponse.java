package com.letsmeet.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class MeetupTicketTypeResponse {

    private Long id;
    private Long meetupId;
    private String name;
    private String description;
    private BigDecimal price;
    private String currency;
    private Integer totalQuantity;
    private Integer availableQuantity;
    private LocalDateTime salesStartTime;
    private LocalDateTime salesEndTime;
    private Integer perUserLimit;
    private Boolean isActive;
    private BigDecimal taxPercentage;
    private Integer sortOrder;
    private boolean isSoldOut;
    private boolean isAvailable;

    public MeetupTicketTypeResponse() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getMeetupId() { return meetupId; }
    public void setMeetupId(Long meetupId) { this.meetupId = meetupId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }

    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }

    public Integer getTotalQuantity() { return totalQuantity; }
    public void setTotalQuantity(Integer totalQuantity) { this.totalQuantity = totalQuantity; }

    public Integer getAvailableQuantity() { return availableQuantity; }
    public void setAvailableQuantity(Integer availableQuantity) { this.availableQuantity = availableQuantity; }

    public LocalDateTime getSalesStartTime() { return salesStartTime; }
    public void setSalesStartTime(LocalDateTime salesStartTime) { this.salesStartTime = salesStartTime; }

    public LocalDateTime getSalesEndTime() { return salesEndTime; }
    public void setSalesEndTime(LocalDateTime salesEndTime) { this.salesEndTime = salesEndTime; }

    public Integer getPerUserLimit() { return perUserLimit; }
    public void setPerUserLimit(Integer perUserLimit) { this.perUserLimit = perUserLimit; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean active) { isActive = active; }

    public BigDecimal getTaxPercentage() { return taxPercentage; }
    public void setTaxPercentage(BigDecimal taxPercentage) { this.taxPercentage = taxPercentage; }

    public Integer getSortOrder() { return sortOrder; }
    public void setSortOrder(Integer sortOrder) { this.sortOrder = sortOrder; }

    public boolean isSoldOut() { return isSoldOut; }
    public void setSoldOut(boolean soldOut) { isSoldOut = soldOut; }

    public boolean isAvailable() { return isAvailable; }
    public void setAvailable(boolean available) { isAvailable = available; }
}
