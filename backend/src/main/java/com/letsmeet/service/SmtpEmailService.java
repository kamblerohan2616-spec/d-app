package com.letsmeet.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@Profile("!dev")
public class SmtpEmailService implements EmailService {
    private final JavaMailSender mailSender;
    @Value("${app.mail.from}")
    private String from;
    @Value("${app.frontend.url}")
    private String frontendUrl;

    public SmtpEmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    @Override
    public void sendPasswordResetEmail(String toEmail, String resetToken) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(from);
        message.setTo(toEmail);
        message.setSubject("Reset your Let's Meet password");
        message.setText("Use this link to Reset your Let's Meet password. The link expires in 60 minutes:\n\n"
                + frontendUrl + "/reset-password?token=" + resetToken
                + "\n\nIf you did not request this, you can ignore this email.");
        mailSender.send(message);
    }

    @Override
    public void sendWelcomeEmail(String toEmail, String fullName) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(from);
        message.setTo(toEmail);
        message.setSubject("Welcome to Let's Meet");
        message.setText("Welcome to Let's Meet, " + fullName + ".\n\nYour account has been created successfully.");
        mailSender.send(message);
    }
}
