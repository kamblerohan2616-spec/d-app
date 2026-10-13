package com.letsmeet.dto.response;

public class LegalMetadataResponse {

    private String operatorLegalName;
    private String operatorTradeName;
    private String registeredAddress;
    private String supportEmail;
    private String grievanceOfficerName;
    private String grievanceEmail;
    private String privacyContactEmail;
    private String jurisdiction;
    private String policyVersion;
    private String effectiveDate;

    public LegalMetadataResponse() {}

    public LegalMetadataResponse(String operatorLegalName, String operatorTradeName, String registeredAddress,
                                 String supportEmail, String grievanceOfficerName, String grievanceEmail,
                                 String privacyContactEmail, String jurisdiction, String policyVersion,
                                 String effectiveDate) {
        this.operatorLegalName = operatorLegalName;
        this.operatorTradeName = operatorTradeName;
        this.registeredAddress = registeredAddress;
        this.supportEmail = supportEmail;
        this.grievanceOfficerName = grievanceOfficerName;
        this.grievanceEmail = grievanceEmail;
        this.privacyContactEmail = privacyContactEmail;
        this.jurisdiction = jurisdiction;
        this.policyVersion = policyVersion;
        this.effectiveDate = effectiveDate;
    }

    public String getOperatorLegalName() { return operatorLegalName; }
    public void setOperatorLegalName(String operatorLegalName) { this.operatorLegalName = operatorLegalName; }

    public String getOperatorTradeName() { return operatorTradeName; }
    public void setOperatorTradeName(String operatorTradeName) { this.operatorTradeName = operatorTradeName; }

    public String getRegisteredAddress() { return registeredAddress; }
    public void setRegisteredAddress(String registeredAddress) { this.registeredAddress = registeredAddress; }

    public String getSupportEmail() { return supportEmail; }
    public void setSupportEmail(String supportEmail) { this.supportEmail = supportEmail; }

    public String getGrievanceOfficerName() { return grievanceOfficerName; }
    public void setGrievanceOfficerName(String grievanceOfficerName) { this.grievanceOfficerName = grievanceOfficerName; }

    public String getGrievanceEmail() { return grievanceEmail; }
    public void setGrievanceEmail(String grievanceEmail) { this.grievanceEmail = grievanceEmail; }

    public String getPrivacyContactEmail() { return privacyContactEmail; }
    public void setPrivacyContactEmail(String privacyContactEmail) { this.privacyContactEmail = privacyContactEmail; }

    public String getJurisdiction() { return jurisdiction; }
    public void setJurisdiction(String jurisdiction) { this.jurisdiction = jurisdiction; }

    public String getPolicyVersion() { return policyVersion; }
    public void setPolicyVersion(String policyVersion) { this.policyVersion = policyVersion; }

    public String getEffectiveDate() { return effectiveDate; }
    public void setEffectiveDate(String effectiveDate) { this.effectiveDate = effectiveDate; }
}
