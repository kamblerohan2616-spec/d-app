package com.letsmeet.service;

public interface EmailService {
    void sendPasswordResetEmail(String toEmail, String resetToken);
    void sendWelcomeEmail(String toEmail, String fullName);
    void sendEmailVerification(String toEmail, String verificationToken, String fullName);
}
