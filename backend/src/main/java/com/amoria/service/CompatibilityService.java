package com.amoria.service;

import com.amoria.entity.UserProfile;
import com.amoria.entity.enums.RelationshipIntention;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class CompatibilityService {

    public static class CompatibilityResult {
        private final int score;
        private final List<String> whyConnect;

        public CompatibilityResult(int score, List<String> whyConnect) {
            this.score = score;
            this.whyConnect = whyConnect;
        }

        public int getScore() {
            return score;
        }

        public List<String> getWhyConnect() {
            return whyConnect;
        }
    }

    public CompatibilityResult calculateCompatibility(UserProfile userA, UserProfile userB) {
        if (userA == null || userB == null) {
            return new CompatibilityResult(50, Collections.singletonList("New intentional connection"));
        }

        double score = 0.0;
        List<String> reasons = new ArrayList<>();

        // 1. Pillar 1: Relationship Intention (30%)
        double intentionScore = calculateIntentionScore(userA.getRelationshipIntention(), userB.getRelationshipIntention(), reasons);
        score += intentionScore;

        // 2. Pillar 2: Core Values & Family Plans (25%)
        double valuesScore = calculateValuesScore(userA, userB, reasons);
        score += valuesScore;

        // 3. Pillar 3: Lifestyle Rhythms (20%)
        double lifestyleScore = calculateLifestyleScore(userA, userB, reasons);
        score += lifestyleScore;

        // 4. Pillar 4: Shared Passions & Interests (15%)
        double interestsScore = calculateInterestsScore(userA, userB, reasons);
        score += interestsScore;

        // 5. Pillar 5: Geographic Proximity (10%)
        double locationScore = calculateLocationScore(userA, userB, reasons);
        score += locationScore;

        int finalScore = (int) Math.round(Math.min(100.0, Math.max(20.0, score)));

        if (reasons.isEmpty()) {
            reasons.add("Shared commitment to mindful dating and honest communication");
            reasons.add("Complementary life stages and mutual goals");
        }

        return new CompatibilityResult(finalScore, reasons);
    }

    private double calculateIntentionScore(RelationshipIntention a, RelationshipIntention b, List<String> reasons) {
        if (a == null || b == null) return 15.0;

        if (a == b) {
            reasons.add("Aligned Relationship Intention: Both actively seeking " + formatIntention(a));
            return 30.0;
        }

        if ((a == RelationshipIntention.MARRIAGE && b == RelationshipIntention.COMMITTED_RELATIONSHIP) ||
            (b == RelationshipIntention.MARRIAGE && a == RelationshipIntention.COMMITTED_RELATIONSHIP)) {
            reasons.add("Harmonious Relationship Trajectory: Shared aspiration for committed partnership");
            return 25.0;
        }

        if ((a == RelationshipIntention.LIFE_PARTNER || b == RelationshipIntention.LIFE_PARTNER)) {
            return 22.0;
        }

        return 10.0;
    }

    private double calculateValuesScore(UserProfile a, UserProfile b, List<String> reasons) {
        double score = 0.0;

        // Family Plans (up to 15)
        if (a.getFamilyPlans() != null && b.getFamilyPlans() != null) {
            if (a.getFamilyPlans().equalsIgnoreCase(b.getFamilyPlans())) {
                score += 15.0;
                reasons.add("Harmonized Future Outlook: Shared family goals (" + a.getFamilyPlans() + ")");
            } else {
                score += 7.0;
            }
        } else {
            score += 10.0;
        }

        // Core Values (up to 10)
        Set<String> valuesA = parseCsv(a.getCoreValues());
        Set<String> valuesB = parseCsv(b.getCoreValues());

        Set<String> commonValues = new HashSet<>(valuesA);
        commonValues.retainAll(valuesB);

        if (!commonValues.isEmpty()) {
            score += Math.min(10.0, commonValues.size() * 3.5);
            reasons.add("Core Pillars: Shared values of " + String.join(", ", commonValues));
        } else {
            score += 5.0;
        }

        return Math.min(25.0, score);
    }

    private double calculateLifestyleScore(UserProfile a, UserProfile b, List<String> reasons) {
        if (a.getLifestyle() == null || b.getLifestyle() == null) {
            return 12.0;
        }

        // Check lifestyle compatibility
        Set<String> lifeA = parseCsv(a.getLifestyle());
        Set<String> lifeB = parseCsv(b.getLifestyle());

        Set<String> commonLife = new HashSet<>(lifeA);
        commonLife.retainAll(lifeB);

        if (!commonLife.isEmpty()) {
            reasons.add("Synchronized Daily Rhythms: Matching lifestyle habits in " + String.join(", ", commonLife));
            return Math.min(20.0, 10.0 + (commonLife.size() * 3.0));
        }

        return 12.0;
    }

    private double calculateInterestsScore(UserProfile a, UserProfile b, List<String> reasons) {
        Set<String> setA = parseCsv(a.getInterests());
        Set<String> setB = parseCsv(b.getInterests());

        if (setA.isEmpty() || setB.isEmpty()) {
            return 8.0;
        }

        Set<String> common = new HashSet<>(setA);
        common.retainAll(setB);

        if (!common.isEmpty()) {
            reasons.add("Mutual Passions: " + String.join(", ", common));
            return Math.min(15.0, 5.0 + (common.size() * 2.5));
        }

        return 6.0;
    }

    private double calculateLocationScore(UserProfile a, UserProfile b, List<String> reasons) {
        if (a.getCity() != null && b.getCity() != null && a.getCity().equalsIgnoreCase(b.getCity())) {
            reasons.add("Local Proximity: Both residing in " + a.getCity());
            return 10.0;
        }
        if (a.getState() != null && b.getState() != null && a.getState().equalsIgnoreCase(b.getState())) {
            return 7.0;
        }
        return 4.0;
    }

    private Set<String> parseCsv(String input) {
        if (input == null || input.trim().isEmpty()) return Collections.emptySet();
        Set<String> set = new HashSet<>();
        for (String item : input.split(",")) {
            String trimmed = item.trim().toLowerCase();
            if (!trimmed.isEmpty()) set.add(trimmed);
        }
        return set;
    }

    private String formatIntention(RelationshipIntention intention) {
        switch (intention) {
            case MARRIAGE: return "Marriage & Long-term Family";
            case COMMITTED_RELATIONSHIP: return "Committed Partnership";
            case LIFE_PARTNER: return "Lifelong Partnership";
            case DATING_TO_MARRY: return "Dating with Marriage in mind";
            default: return "Meaningful Connection";
        }
    }
}
