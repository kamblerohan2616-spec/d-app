package com.letsmeet.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class ConsentRecordRequest {

    @NotBlank(message = "Policy type is required")
    private String policyType;

    private String policyVersion = "1.0.0";

    @NotNull(message = "Consent status is required")
    private Boolean isConsented;

    public ConsentRecordRequest() {}

    public ConsentRecordRequest(String policyType, String policyVersion, Boolean isConsented) {
        this.policyType = policyType;
        this.policyVersion = policyVersion;
        this.isConsented = isConsented;
    }

    public String getPolicyType() { return policyType; }
    public void setPolicyType(String policyType) { this.policyType = policyType; }

    public String getPolicyVersion() { return policyVersion; }
    public void setPolicyVersion(String policyVersion) { this.policyVersion = policyVersion; }

    public Boolean getIsConsented() { return isConsented; }
    public void setIsConsented(Boolean isConsented) { this.isConsented = isConsented; }
}
