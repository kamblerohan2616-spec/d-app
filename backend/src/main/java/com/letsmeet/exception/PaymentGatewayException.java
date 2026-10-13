package com.letsmeet.exception;

public class PaymentGatewayException extends RuntimeException {

    private final String errorCode;

    public PaymentGatewayException(String message) {
        super(message);
        this.errorCode = "PAYMENT_GATEWAY_ERROR";
    }

    public PaymentGatewayException(String message, String errorCode) {
        super(message);
        this.errorCode = errorCode != null ? errorCode : "PAYMENT_GATEWAY_ERROR";
    }

    public PaymentGatewayException(String message, Throwable cause) {
        super(message, cause);
        this.errorCode = "PAYMENT_GATEWAY_ERROR";
    }

    public String getErrorCode() {
        return errorCode;
    }
}
