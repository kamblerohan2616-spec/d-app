package com.letsmeet.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.context.annotation.Profile;

@Service
@Profile("dev")
public class DevEmailService implements EmailService {

    private static final Logger log = LoggerFactory.getLogger(DevEmailService.class);

    @Value("${app.frontend.url:http://localhost:5173}")
    private String frontendUrl;

    @Override
    public void sendPasswordResetEmail(String toEmail, String resetToken) {
        String resetUrl = frontendUrl + "/reset-password?token=" + resetToken;
        log.info("================================================================================");
        log.info("[LET'S MEET SECURE MAIL DISPATCH] Password Reset Requested");
        log.info("Recipient: {}", toEmail);
        log.info("Reset Link: {}", resetUrl);
        log.info("Token: {}", resetToken);
        log.info("Expires in: 60 minutes");
        log.info("================================================================================");
    }

    @Override
    public void sendWelcomeEmail(String toEmail, String fullName) {
        log.info("[LET'S MEET SECURE MAIL DISPATCH] Welcome to Let's Meet, {} ({})", fullName, toEmail);
    }

    @Override
    public void sendEmailVerification(String toEmail, String verificationToken, String fullName) {
        String verifyUrl = frontendUrl + "/verify-email?token=" + verificationToken;
        log.info("================================================================================");
        log.info("[LET'S MEET SECURE MAIL DISPATCH] Email Verification Link Requested");
        log.info("Recipient: {} ({})", fullName, toEmail);
        log.info("Verification URL: {}", verifyUrl);
        log.info("Token: {}", verificationToken);
        log.info("Expires in: 24 hours");
        log.info("================================================================================");
    }
}
