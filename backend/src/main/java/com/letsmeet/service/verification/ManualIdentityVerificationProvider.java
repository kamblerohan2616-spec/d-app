package com.letsmeet.service.verification;

import org.springframework.stereotype.Component;

@Component("manualIdentityVerificationProvider")
public class ManualIdentityVerificationProvider implements IdentityVerificationProvider {

    @Override
    public String getProviderName() {
        return "MANUAL";
    }

    @Override
    public VerificationProviderResult verifyDocument(String documentUrl, String idType) {
        return VerificationProviderResult.manualReview("Identity document submitted and queued for concierge verification");
    }

    @Override
    public VerificationProviderResult verifySelfieLiveness(String selfieUrl) {
        return VerificationProviderResult.manualReview("Selfie liveness check queued for concierge review");
    }
}
