package com.letsmeet.service;

import com.letsmeet.dto.request.ModerationActionRequest;
import com.letsmeet.entity.ModerationLog;
import com.letsmeet.entity.User;
import com.letsmeet.entity.UserPhoto;
import com.letsmeet.entity.UserProfile;

import java.util.List;

public interface ModerationService {
    ModerationResult moderateProfile(UserProfile profile);
    ModerationResult moderateMessage(String messageText);
    ModerationResult moderatePhoto(UserPhoto photo);
    ModerationRisk calculateRisk(User user);
    ModerationLog executeModerationAction(Long adminId, ModerationActionRequest request);

    class ModerationResult {
        private boolean flagged;
        private String riskLevel;
        private List<String> reasons;
        private String engine = "RULE_BASED_DETERMINISTIC";

        public ModerationResult(boolean flagged, String riskLevel, List<String> reasons) {
            this.flagged = flagged;
            this.riskLevel = riskLevel;
            this.reasons = reasons;
            this.engine = "RULE_BASED_DETERMINISTIC";
        }
        public boolean isFlagged() { return flagged; }
        public String getRiskLevel() { return riskLevel; }
        public List<String> getReasons() { return reasons; }
        public String getEngine() { return engine; }
    }

    class ModerationRisk {
        private int riskScore; // 0-100
        private String riskLevel;
        private List<String> riskFactors;
        private String methodology = "RULE_BASED_DETERMINISTIC";

        public ModerationRisk(int riskScore, String riskLevel, List<String> riskFactors) {
            this.riskScore = riskScore;
            this.riskLevel = riskLevel;
            this.riskFactors = riskFactors;
            this.methodology = "RULE_BASED_DETERMINISTIC";
        }
        public int getRiskScore() { return riskScore; }
        public String getRiskLevel() { return riskLevel; }
        public List<String> getRiskFactors() { return riskFactors; }
        public String getMethodology() { return methodology; }
    }
}
