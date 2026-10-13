package com.letsmeet.service;

import com.letsmeet.exception.BadRequestException;
import com.twilio.Twilio;
import com.twilio.rest.api.v2010.account.Message;
import com.twilio.type.PhoneNumber;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Service;

@Service
@Profile("!dev")
public class TwilioSmsService implements SmsService {
    @Value("${letsmeet.sms.twilio.account-sid:}")
    private String accountSid;
    @Value("${letsmeet.sms.twilio.auth-token:}")
    private String authToken;
    @Value("${letsmeet.sms.twilio.from-number:}")
    private String fromNumber;

    @Override
    public boolean sendOtp(String phoneNumber, String otp) {
        if (accountSid.isBlank() || authToken.isBlank() || fromNumber.isBlank()) {
            throw new BadRequestException("SMS provider is not configured.");
        }
        try {
            Twilio.init(accountSid, authToken);
            Message.creator(new PhoneNumber(phoneNumber), new PhoneNumber(fromNumber),
                    "Your Let's Meet verification code is " + otp + ". It expires in 5 minutes.").create();
            return true;
        } catch (Exception ex) {
            return false;
        }
    }
}
