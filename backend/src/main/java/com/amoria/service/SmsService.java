package com.amoria.service;

public interface SmsService {
    boolean sendOtp(String phoneNumber, String otp);
}
