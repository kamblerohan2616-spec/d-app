package com.letsmeet.dto.request;

import com.letsmeet.entity.enums.CallType;
import jakarta.validation.constraints.NotNull;

public class InitiateCallRequest {

    @NotNull(message = "Match ID is required")
    private Long matchId;

    @NotNull(message = "Call type is required (AUDIO or VIDEO)")
    private CallType callType;

    public InitiateCallRequest() {}

    public InitiateCallRequest(Long matchId, CallType callType) {
        this.matchId = matchId;
        this.callType = callType;
    }

    public Long getMatchId() {
        return matchId;
    }

    public void setMatchId(Long matchId) {
        this.matchId = matchId;
    }

    public CallType getCallType() {
        return callType;
    }

    public void setCallType(CallType callType) {
        this.callType = callType;
    }
}
