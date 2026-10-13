package com.letsmeet.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public class CreateTicketTypeRequest {

    @NotBlank(message = "Ticket type name is required")
    @Size(max = 100)
    private String name;

    @Size(max = 500)
    private String description;

    @NotNull(message = "Price is required")
    @DecimalMin(value = "0.0", inclusive = true, message = "Price cannot be negative")
    private BigDecimal price;

    private String currency = "INR";

    @NotNull(message = "Total quantity is required")
    @Min(value = 1, message = "Quantity must be at least 1")
    private Integer totalQuantity;

    private LocalDateTime salesStartTime;
    private LocalDateTime salesEndTime;

    @Min(value = 1, message = "Per user limit must be at least 1")
    private Integer perUserLimit = 5;

    private Boolean isActive = true;

    @DecimalMin(value = "0.0", inclusive = true)
    private BigDecimal taxPercentage = BigDecimal.ZERO;

    private Integer sortOrder = 0;

    public CreateTicketTypeRequest() {}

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
}
