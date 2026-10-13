package com.letsmeet.dto.request;

import jakarta.validation.constraints.NotBlank;

public class CallSignalingRequest {

    @NotBlank(message = "Call UUID is required")
    private String callUuid;

    @NotBlank(message = "Signaling message type is required")
    private String type;

    private Object payload;

    public CallSignalingRequest() {}

    public CallSignalingRequest(String callUuid, String type, Object payload) {
        this.callUuid = callUuid;
        this.type = type;
        this.payload = payload;
    }

    public String getCallUuid() {
        return callUuid;
    }

    public void setCallUuid(String callUuid) {
        this.callUuid = callUuid;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public Object getPayload() {
        return payload;
    }

    public void setPayload(Object payload) {
        this.payload = payload;
    }
}
