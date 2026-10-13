package com.letsmeet.service;

public interface SmsService {
    boolean sendOtp(String phoneNumber, String otp);
}
