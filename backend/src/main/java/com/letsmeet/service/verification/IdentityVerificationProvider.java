package com.letsmeet.service.verification;

public interface IdentityVerificationProvider {
    String getProviderName();
    VerificationProviderResult verifyDocument(String documentUrl, String idType);
    VerificationProviderResult verifySelfieLiveness(String selfieUrl);
}
