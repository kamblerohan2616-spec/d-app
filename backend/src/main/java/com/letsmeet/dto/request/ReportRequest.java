package com.letsmeet.dto.request;

import com.letsmeet.entity.enums.ReportCategory;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class ReportRequest {

    @NotNull(message = "Reported user ID is required")
    private Long reportedUserId;

    private ReportCategory category = ReportCategory.OTHER;

    private String categoryString;

    @NotBlank(message = "Explanation is required")
    private String explanation;

    public ReportRequest() {}

    public Long getReportedUserId() { return reportedUserId; }
    public void setReportedUserId(Long reportedUserId) { this.reportedUserId = reportedUserId; }

    public ReportCategory getCategory() { return category; }
    public void setCategory(ReportCategory category) {
        this.category = category;
        this.categoryString = category != null ? category.name() : null;
    }

    public String getCategoryString() {
        return category != null ? category.name() : categoryString;
    }
    public void setCategoryString(String cat) {
        this.categoryString = cat;
        if (cat != null) {
            try { this.category = ReportCategory.valueOf(cat.toUpperCase()); } catch (Exception ignored) {}
        }
    }

    public String getExplanation() { return explanation; }
    public void setExplanation(String explanation) { this.explanation = explanation; }

    public String getReason() { return explanation; }
    public void setReason(String reason) { this.explanation = reason; }
}
