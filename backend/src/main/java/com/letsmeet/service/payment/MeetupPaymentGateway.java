package com.letsmeet.service.payment;

import com.letsmeet.dto.request.VerifyPaymentRequest;
import com.letsmeet.dto.response.MeetupPaymentResponse;
import com.letsmeet.entity.MeetupBooking;
import com.letsmeet.entity.MeetupPayment;

import java.math.BigDecimal;

public interface MeetupPaymentGateway {

    String getProviderName();

    boolean isConfigured();

    MeetupPayment createPaymentOrder(MeetupBooking booking);

    boolean verifySignature(MeetupBooking booking, VerifyPaymentRequest request);

    boolean processRefund(MeetupBooking booking, MeetupPayment payment, BigDecimal amount, String reason);
}
