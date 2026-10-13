package com.letsmeet.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.context.annotation.Profile;

@Service
@Profile("dev")
public class DevSmsService implements SmsService {

    private static final Logger log = LoggerFactory.getLogger(DevSmsService.class);

    @Override
    public boolean sendOtp(String phoneNumber, String otp) {
        // Production-safe logging: Never log the raw OTP or full PII in production log streams
        String maskedPhone = phoneNumber.length() > 4 
                ? phoneNumber.substring(0, 3) + "****" + phoneNumber.substring(phoneNumber.length() - 2) 
                : "****";
        log.info("SMS Gateway: Dispatching verification code to {}", maskedPhone);
        return true;
    }
}
