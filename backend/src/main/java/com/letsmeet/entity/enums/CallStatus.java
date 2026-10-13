package com.letsmeet.entity.enums;

public enum CallStatus {
    RINGING,
    ACCEPTED,
    CONNECTING,
    CONNECTED,
    REJECTED,
    MISSED,
    CANCELLED,
    ENDED,
    FAILED,
    BUSY,
    TIMEOUT;

    public boolean isTerminal() {
        return this == REJECTED
                || this == MISSED
                || this == CANCELLED
                || this == ENDED
                || this == FAILED
                || this == BUSY
                || this == TIMEOUT;
    }

    public boolean isActive() {
        return this == RINGING
                || this == ACCEPTED
                || this == CONNECTING
                || this == CONNECTED;
    }
}
