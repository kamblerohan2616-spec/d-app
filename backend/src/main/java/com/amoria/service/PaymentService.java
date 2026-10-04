package com.amoria.service;

import com.amoria.dto.response.PaymentResponse;
import com.amoria.entity.Payment;
import com.amoria.entity.Subscription;
import com.amoria.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.util.List;

public interface PaymentService {

    Payment createPendingPayment(User user, Subscription subscription, BigDecimal amount, String currency, String provider, String reference);

    PaymentResponse verifyAndActivatePayment(Long paymentId, String externalTransactionId, Long verifiedByUserId);

    PaymentResponse rejectPayment(Long paymentId, String reason, Long verifiedByUserId);

    List<PaymentResponse> getUserPayments(Long userId);

    List<PaymentResponse> getPendingPayments();

    Page<PaymentResponse> getAllPayments(Pageable pageable);
}
