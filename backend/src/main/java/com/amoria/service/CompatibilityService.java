package com.amoria.service;

import com.amoria.entity.UserProfile;
import com.amoria.entity.enums.FutureChildrenPreference;
import com.amoria.entity.enums.RelationshipIntention;
import com.amoria.entity.enums.RemarriageTimeline;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class CompatibilityService {

    public static class CompatibilityResult {
        private final int score;
        private final List<String> whyConnect;
        private final Integer distanceKm;

        private final Integer relationshipIntentions;
        private final Integer coreValuesFamily;
        private final Integer lifestyle;
        private final Integer interests;
        private final Integer proximity;

        public CompatibilityResult(int score, List<String> whyConnect) {
            this(score, whyConnect, null, null, null, null, null, null);
        }

        public CompatibilityResult(int score, List<String> whyConnect, Integer distanceKm) {
            this(score, whyConnect, distanceKm, null, null, null, null, null);
        }

        public CompatibilityResult(int score, List<String> whyConnect, Integer distanceKm,
                                   Integer relationshipIntentions, Integer coreValuesFamily,
                                   Integer lifestyle, Integer interests, Integer proximity) {
            this.score = score;
            this.whyConnect = whyConnect != null ? Collections.unmodifiableList(new ArrayList<>(whyConnect)) : Collections.emptyList();
            this.distanceKm = distanceKm;
            this.relationshipIntentions = relationshipIntentions;
            this.coreValuesFamily = coreValuesFamily;
            this.lifestyle = lifestyle;
            this.interests = interests;
            this.proximity = proximity;
        }

        public int getScore() { return score; }
        public List<String> getWhyConnect() { return whyConnect; }
        public Integer getDistanceKm() { return distanceKm; }
        public Integer getRelationshipIntentions() { return relationshipIntentions; }
        public Integer getCoreValuesFamily() { return coreValuesFamily; }
        public Integer getLifestyle() { return lifestyle; }
        public Integer getInterests() { return interests; }
        public Integer getProximity() { return proximity; }
    }

    public CompatibilityResult calculateCompatibility(UserProfile userA, UserProfile userB) {
        if (userA == null || userB == null) {
            return new CompatibilityResult(50, List.of("Explore profile to discover shared chemistry"));
        }

        List<String> reasons = new ArrayList<>();
        double score = 0.0;

        // 1. Pillar 1: Relationship Intentions (30%)
        double intentionScore = calculateIntentionScore(userA.getRelationshipIntention(), userB.getRelationshipIntention(), reasons);
        score += intentionScore;

        // 2. Pillar 2: Core Values & Family (25%) - Includes Second-Chance / Remarriage Alignment
        double valuesScore = calculateValuesScore(userA, userB, reasons);
        score += valuesScore;

        // 3. Pillar 3: Lifestyle Rhythms (20%)
        double lifestyleScore = calculateLifestyleScore(userA, userB, reasons);
        score += lifestyleScore;

        // 4. Pillar 4: Shared Passions & Interests (15%)
        double interestsScore = calculateInterestsScore(userA, userB, reasons);
        score += interestsScore;

        // 5. Pillar 5: Geographic Proximity (10%)
        Integer distanceKm = null;
        double locationScore;
        if (isValidCoordinate(userA.getLatitude(), userA.getLongitude()) && isValidCoordinate(userB.getLatitude(), userB.getLongitude())) {
            double dist = calculateHaversineDistanceKm(
                    userA.getLatitude(), userA.getLongitude(),
                    userB.getLatitude(), userB.getLongitude()
            );
            distanceKm = (int) Math.round(dist);

            if (dist <= 10.0) {
                locationScore = 10.0;
                reasons.add("Local Proximity: Living within " + Math.max(1, distanceKm) + " km of each other");
            } else if (dist <= 25.0) {
                locationScore = 8.5;
                reasons.add("Nearby Connection: Living within " + distanceKm + " km");
            } else if (dist <= 50.0) {
                locationScore = 7.0;
                reasons.add("Metro Area: Within " + distanceKm + " km");
            } else if (dist <= 100.0) {
                locationScore = 5.0;
            } else {
                locationScore = 2.0;
            }
        } else {
            locationScore = calculateLocationScore(userA, userB, reasons);
        }
        score += locationScore;

        int finalScore = (int) Math.round(Math.min(100.0, Math.max(20.0, score)));

        Integer pIntention = (userA.getRelationshipIntention() == null && userB.getRelationshipIntention() == null)
                ? null
                : (int) Math.round(Math.min(100.0, Math.max(0.0, (intentionScore / 30.0) * 100.0)));

        boolean hasValuesData = (userA.getFamilyPlans() != null || userB.getFamilyPlans() != null ||
                                 !parseCsv(userA.getCoreValues()).isEmpty() || !parseCsv(userB.getCoreValues()).isEmpty() ||
                                 userA.getFutureChildrenPreference() != null || userB.getFutureChildrenPreference() != null ||
                                 userA.getRemarriageTimeline() != null || userB.getRemarriageTimeline() != null);

        Integer pValues = !hasValuesData
                ? null
                : (int) Math.round(Math.min(100.0, Math.max(0.0, (valuesScore / 25.0) * 100.0)));

        Integer pLifestyle = (userA.getLifestyle() == null && userB.getLifestyle() == null)
                ? null
                : (int) Math.round(Math.min(100.0, Math.max(0.0, (lifestyleScore / 20.0) * 100.0)));

        Integer pInterests = (parseCsv(userA.getInterests()).isEmpty() && parseCsv(userB.getInterests()).isEmpty())
                ? null
                : (int) Math.round(Math.min(100.0, Math.max(0.0, (interestsScore / 15.0) * 100.0)));

        Integer pProximity = (!isValidCoordinate(userA.getLatitude(), userA.getLongitude()) &&
                              !isValidCoordinate(userB.getLatitude(), userB.getLongitude()) &&
                              userA.getCity() == null && userB.getCity() == null &&
                              userA.getState() == null && userB.getState() == null)
                ? null
                : (int) Math.round(Math.min(100.0, Math.max(0.0, (locationScore / 10.0) * 100.0)));

        if (reasons.isEmpty()) {
            reasons.add("Shared commitment to mindful dating and intentional partnership");
            reasons.add("Complementary life stages and mutual goals");
        }

        return new CompatibilityResult(finalScore, reasons, distanceKm, pIntention, pValues, pLifestyle, pInterests, pProximity);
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

        // Family Plans
        if (a.getFamilyPlans() != null && b.getFamilyPlans() != null) {
            if (a.getFamilyPlans().equalsIgnoreCase(b.getFamilyPlans())) {
                score += 8.0;
                reasons.add("Harmonized Future Outlook: Shared family goals (" + a.getFamilyPlans() + ")");
            } else {
                score += 4.0;
            }
        } else {
            score += 5.0;
        }

        // Second-Chance Children Preference Compatibility
        if (a.getFutureChildrenPreference() != null && b.getFutureChildrenPreference() != null) {
            if (a.getFutureChildrenPreference() == b.getFutureChildrenPreference()) {
                score += 5.0;
                reasons.add("Aligned on future children plans");
            } else if (a.getFutureChildrenPreference() == FutureChildrenPreference.MAYBE ||
                       b.getFutureChildrenPreference() == FutureChildrenPreference.MAYBE) {
                score += 3.5;
            } else {
                score += 1.0;
            }
        } else {
            score += 4.0;
        }

        // Remarriage Timeline Alignment
        if (a.getRemarriageTimeline() != null && b.getRemarriageTimeline() != null) {
            if (a.getRemarriageTimeline() == b.getRemarriageTimeline()) {
                score += 4.0;
                reasons.add("Synchronized timeline for next life chapter");
            } else {
                score += 2.0;
            }
        } else {
            score += 3.0;
        }

        // Core Values
        Set<String> valuesA = parseCsv(a.getCoreValues());
        Set<String> valuesB = parseCsv(b.getCoreValues());

        Set<String> commonValues = new HashSet<>(valuesA);
        commonValues.retainAll(valuesB);

        if (!commonValues.isEmpty()) {
            score += Math.min(8.0, commonValues.size() * 2.5);
            reasons.add("Core Pillars: Shared values of " + String.join(", ", commonValues));
        } else {
            score += 3.0;
        }

        return Math.min(25.0, score);
    }

    private double calculateLifestyleScore(UserProfile a, UserProfile b, List<String> reasons) {
        if (a.getLifestyle() == null || b.getLifestyle() == null) {
            return 12.0;
        }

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

    public static boolean isValidCoordinate(Double lat, Double lon) {
        return lat != null && lon != null && lat >= -90.0 && lat <= 90.0 && lon >= -180.0 && lon <= 180.0;
    }

    public static double calculateHaversineDistanceKm(double lat1, double lon1, double lat2, double lon2) {
        final double R = 6371.0;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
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
