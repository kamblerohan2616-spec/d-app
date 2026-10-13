package com.letsmeet.dto.response;

import java.util.List;
import java.util.Map;

public class ProfileCoachResponse {
    private int overallCompleteness;
    private Map<String, Integer> sectionScores;
    private List<String> recommendations;
    private List<String> strengths;
    private String methodology = "RULE_BASED_DETERMINISTIC";

    public ProfileCoachResponse() {}
    public ProfileCoachResponse(int overallCompleteness, Map<String, Integer> sectionScores,
                                List<String> recommendations, List<String> strengths) {
        this.overallCompleteness = overallCompleteness;
        this.sectionScores = sectionScores;
        this.recommendations = recommendations;
        this.strengths = strengths;
        this.methodology = "RULE_BASED_DETERMINISTIC";
    }
    public int getOverallCompleteness() { return overallCompleteness; }
    public int getCompletenessScore() { return overallCompleteness; }
    public void setOverallCompleteness(int overallCompleteness) { this.overallCompleteness = overallCompleteness; }
    public Map<String, Integer> getSectionScores() { return sectionScores; }
    public void setSectionScores(Map<String, Integer> sectionScores) { this.sectionScores = sectionScores; }
    public List<String> getRecommendations() { return recommendations; }
    public void setRecommendations(List<String> recommendations) { this.recommendations = recommendations; }
    public List<String> getStrengths() { return strengths; }
    public void setStrengths(List<String> strengths) { this.strengths = strengths; }
    public String getMethodology() { return methodology; }
}
