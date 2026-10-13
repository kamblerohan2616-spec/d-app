package com.letsmeet.dto.response;

import com.letsmeet.entity.enums.CallStatus;
import com.letsmeet.entity.enums.CallType;

import java.time.LocalDateTime;
import java.util.UUID;

public class CallSignalingEvent {

    private String eventId;
    private String callUuid;
    private Long matchId;
    private Long senderId;
    private Long recipientId;
    private String type;
    private CallType callType;
    private CallStatus status;
    private Object payload;
    private CallSessionResponse session;
    private String timestamp;

    public CallSignalingEvent() {
        this.eventId = UUID.randomUUID().toString();
        this.timestamp = LocalDateTime.now().toString();
    }

    public CallSignalingEvent(String callUuid, Long matchId, Long senderId, Long recipientId, String type, CallType callType, CallStatus status, Object payload, CallSessionResponse session) {
        this.eventId = UUID.randomUUID().toString();
        this.callUuid = callUuid;
        this.matchId = matchId;
        this.senderId = senderId;
        this.recipientId = recipientId;
        this.type = type;
        this.callType = callType;
        this.status = status;
        this.payload = payload;
        this.session = session;
        this.timestamp = LocalDateTime.now().toString();
    }

    public String getEventId() {
        return eventId;
    }

    public void setEventId(String eventId) {
        this.eventId = eventId;
    }

    public String getCallUuid() {
        return callUuid;
    }

    public void setCallUuid(String callUuid) {
        this.callUuid = callUuid;
    }

    public Long getMatchId() {
        return matchId;
    }

    public void setMatchId(Long matchId) {
        this.matchId = matchId;
    }

    public Long getSenderId() {
        return senderId;
    }

    public void setSenderId(Long senderId) {
        this.senderId = senderId;
    }

    public Long getRecipientId() {
        return recipientId;
    }

    public void setRecipientId(Long recipientId) {
        this.recipientId = recipientId;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public CallType getCallType() {
        return callType;
    }

    public void setCallType(CallType callType) {
        this.callType = callType;
    }

    public CallStatus getStatus() {
        return status;
    }

    public void setStatus(CallStatus status) {
        this.status = status;
    }

    public Object getPayload() {
        return payload;
    }

    public void setPayload(Object payload) {
        this.payload = payload;
    }

    public CallSessionResponse getSession() {
        return session;
    }

    public void setSession(CallSessionResponse session) {
        this.session = session;
    }

    public String getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(String timestamp) {
        this.timestamp = timestamp;
    }
}
