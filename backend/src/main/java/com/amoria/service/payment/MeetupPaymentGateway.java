package com.amoria.service.payment;

import com.amoria.dto.request.VerifyPaymentRequest;
import com.amoria.dto.response.MeetupPaymentResponse;
import com.amoria.entity.MeetupBooking;
import com.amoria.entity.MeetupPayment;

import java.math.BigDecimal;

public interface MeetupPaymentGateway {

    String getProviderName();

    boolean isConfigured();

    MeetupPayment createPaymentOrder(MeetupBooking booking);

    boolean verifySignature(MeetupBooking booking, VerifyPaymentRequest request);

    boolean processRefund(MeetupBooking booking, MeetupPayment payment, BigDecimal amount, String reason);
}
