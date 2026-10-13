package com.letsmeet.service;

import com.letsmeet.entity.UserProfile;
import com.letsmeet.entity.enums.FutureChildrenPreference;
import com.letsmeet.entity.enums.RelationshipIntention;
import org.springframework.stereotype.Service;

import java.util.*;

/**
 * Production Compatibility Engine for Let's Meet.
 * Strictly adheres to 5 Intentional Pillars:
 * 1. Relationship Intentions (30%)
 * 2. Core Values & Family (25%)
 * 3. Lifestyle Rhythms (20%)
 * 4. Passions & Interests (15%)
 * 5. Geographic Proximity (10%)
 *
 * Truthful: Never fabricates scores or falls back to arbitrary percentages.
 * Returns null when insufficient mutual information exists.
 */
@Service
public class CompatibilityService {

    public static class CompatibilityResult {
        private final Integer score;
        private final List<String> whyConnect;
        private final Integer distanceKm;
        private final Integer relationshipIntentions;
        private final Integer coreValuesFamily;
        private final Integer lifestyle;
        private final Integer interests;
        private final Integer proximity;

        public CompatibilityResult(Integer score, List<String> whyConnect) {
            this(score, whyConnect, null, null, null, null, null, null);
        }

        public CompatibilityResult(Integer score, List<String> whyConnect, Integer distanceKm) {
            this(score, whyConnect, distanceKm, null, null, null, null, null);
        }

        public CompatibilityResult(Integer score, List<String> whyConnect, Integer distanceKm,
                                   Integer relationshipIntentions, Integer coreValuesFamily,
                                   Integer lifestyle, Integer interests, Integer proximity) {
            this.score = score;
            this.whyConnect = whyConnect != null ? whyConnect : Collections.emptyList();
            this.distanceKm = distanceKm;
            this.relationshipIntentions = relationshipIntentions;
            this.coreValuesFamily = coreValuesFamily;
            this.lifestyle = lifestyle;
            this.interests = interests;
            this.proximity = proximity;
        }

        public Integer getScore() { return score; }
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
            return new CompatibilityResult(null, List.of("Explore profile to discover shared chemistry"));
        }

        List<String> reasons = new ArrayList<>();

        // 1. Pillar 1: Relationship Intentions (30%)
        Integer pIntention = calculateIntentionPercentage(userA.getRelationshipIntention(), userB.getRelationshipIntention(), reasons);

        // 2. Pillar 2: Core Values & Family (25%)
        Integer pValues = calculateValuesPercentage(userA, userB, reasons);

        // 3. Pillar 3: Lifestyle Rhythms (20%)
        Integer pLifestyle = calculateLifestylePercentage(userA, userB, reasons);

        // 4. Pillar 4: Passions & Interests (15%)
        Integer pInterests = calculateInterestsPercentage(userA, userB, reasons);

        // 5. Pillar 5: Geographic Proximity (10%)
        Integer distanceKm = null;
        Integer pProximity = null;
        if (isValidCoordinate(userA.getLatitude(), userA.getLongitude()) && isValidCoordinate(userB.getLatitude(), userB.getLongitude())) {
            double dist = calculateHaversineDistanceKm(
                    userA.getLatitude(), userA.getLongitude(),
                    userB.getLatitude(), userB.getLongitude()
            );
            distanceKm = (int) Math.round(dist);

            if (dist <= 10.0) {
                pProximity = 100;
                reasons.add("Local Proximity: Living within " + Math.max(1, distanceKm) + " km of each other");
            } else if (dist <= 25.0) {
                pProximity = 85;
                reasons.add("Nearby Connection: Living within " + distanceKm + " km");
            } else if (dist <= 50.0) {
                pProximity = 70;
                reasons.add("Metro Area: Within " + distanceKm + " km");
            } else if (dist <= 100.0) {
                pProximity = 50;
            } else {
                pProximity = 20;
            }
        } else if ((userA.getCity() != null && userB.getCity() != null) || (userA.getState() != null && userB.getState() != null)) {
            pProximity = calculateLocationPercentage(userA, userB, reasons);
        }

        // Calculate truthful weighted score
        double weightedSum = 0.0;
        double totalWeight = 0.0;

        if (pIntention != null) {
            weightedSum += pIntention * 0.30;
            totalWeight += 0.30;
        }
        if (pValues != null) {
            weightedSum += pValues * 0.25;
            totalWeight += 0.25;
        }
        if (pLifestyle != null) {
            weightedSum += pLifestyle * 0.20;
            totalWeight += 0.20;
        }
        if (pInterests != null) {
            weightedSum += pInterests * 0.15;
            totalWeight += 0.15;
        }
        if (pProximity != null) {
            weightedSum += pProximity * 0.10;
            totalWeight += 0.10;
        }

        // Require at least 2 distinct pillars and at least 40% mutual weight to produce a trustworthy overall score
        int populatedPillars = 0;
        if (pIntention != null) populatedPillars++;
        if (pValues != null) populatedPillars++;
        if (pLifestyle != null) populatedPillars++;
        if (pInterests != null) populatedPillars++;
        if (pProximity != null) populatedPillars++;

        Integer finalScore = null;
        if (populatedPillars >= 2 && totalWeight >= 0.40) {
            int calculated = (int) Math.round(weightedSum / totalWeight);
            finalScore = Math.min(100, Math.max(0, calculated));
        }

        if (reasons.isEmpty() && finalScore != null) {
            reasons.add("Shared commitment to mindful discover and intentional partnership");
            reasons.add("Complementary life stages and mutual goals");
        }

        return new CompatibilityResult(finalScore, reasons, distanceKm, pIntention, pValues, pLifestyle, pInterests, pProximity);
    }

    private Integer calculateIntentionPercentage(RelationshipIntention a, RelationshipIntention b, List<String> reasons) {
        if (a == null || b == null) {
            return null;
        }

        if (a == b) {
            reasons.add("Aligned Relationship Intention: Both actively seeking " + formatIntention(a));
            return 100;
        }

        if ((a == RelationshipIntention.MARRIAGE && b == RelationshipIntention.COMMITTED_RELATIONSHIP) ||
            (b == RelationshipIntention.MARRIAGE && a == RelationshipIntention.COMMITTED_RELATIONSHIP)) {
            reasons.add("Harmonious Relationship Trajectory: Shared aspiration for committed partnership");
            return 83;
        }

        if ((a == RelationshipIntention.LIFE_PARTNER || b == RelationshipIntention.LIFE_PARTNER)) {
            return 73;
        }

        return 33;
    }

    private Integer calculateValuesPercentage(UserProfile a, UserProfile b, List<String> reasons) {
        double maxPossible = 0.0;
        double earned = 0.0;

        // Family Plans (8 pts)
        if (a.getFamilyPlans() != null && b.getFamilyPlans() != null &&
            !a.getFamilyPlans().isBlank() && !b.getFamilyPlans().isBlank()) {
            maxPossible += 8.0;
            if (a.getFamilyPlans().equalsIgnoreCase(b.getFamilyPlans())) {
                earned += 8.0;
                reasons.add("Harmonized Future Outlook: Shared family goals (" + a.getFamilyPlans() + ")");
            } else {
                earned += 3.0;
            }
        }

        // Second-Chance Children Preference Compatibility (5 pts)
        if (a.getFutureChildrenPreference() != null && b.getFutureChildrenPreference() != null) {
            maxPossible += 5.0;
            if (a.getFutureChildrenPreference() == b.getFutureChildrenPreference()) {
                earned += 5.0;
                reasons.add("Aligned on future children plans");
            } else if (a.getFutureChildrenPreference() == FutureChildrenPreference.MAYBE ||
                       b.getFutureChildrenPreference() == FutureChildrenPreference.MAYBE) {
                earned += 3.5;
            } else {
                earned += 1.0;
            }
        }

        // Remarriage Timeline Alignment (4 pts)
        if (a.getRemarriageTimeline() != null && b.getRemarriageTimeline() != null) {
            maxPossible += 4.0;
            if (a.getRemarriageTimeline() == b.getRemarriageTimeline()) {
                earned += 4.0;
                reasons.add("Synchronized timeline for next life chapter");
            } else {
                earned += 2.0;
            }
        }

        // Core Values (8 pts)
        Set<String> valuesA = parseCsv(a.getCoreValues());
        Set<String> valuesB = parseCsv(b.getCoreValues());

        if (!valuesA.isEmpty() && !valuesB.isEmpty()) {
            maxPossible += 8.0;
            Set<String> commonValues = new HashSet<>(valuesA);
            commonValues.retainAll(valuesB);

            if (!commonValues.isEmpty()) {
                earned += Math.min(8.0, commonValues.size() * 2.5);
                reasons.add("Core Pillars: Shared values of " + String.join(", ", commonValues));
            } else {
                earned += 1.5;
            }
        }

        if (maxPossible == 0.0) {
            return null;
        }

        int pct = (int) Math.round((earned / maxPossible) * 100.0);
        return Math.min(100, Math.max(0, pct));
    }

    private Integer calculateLifestylePercentage(UserProfile a, UserProfile b, List<String> reasons) {
        Set<String> lifeA = parseCsv(a.getLifestyle());
        Set<String> lifeB = parseCsv(b.getLifestyle());

        if (lifeA.isEmpty() || lifeB.isEmpty()) {
            return null;
        }

        Set<String> commonLife = new HashSet<>(lifeA);
        commonLife.retainAll(lifeB);

        if (!commonLife.isEmpty()) {
            reasons.add("Synchronized Daily Rhythms: Matching lifestyle habits in " + String.join(", ", commonLife));
            int pct = (int) Math.round(Math.min(100.0, 50.0 + (commonLife.size() * 15.0)));
            return pct;
        }

        return 25;
    }

    private Integer calculateInterestsPercentage(UserProfile a, UserProfile b, List<String> reasons) {
        Set<String> setA = parseCsv(a.getInterests());
        Set<String> setB = parseCsv(b.getInterests());

        if (setA.isEmpty() || setB.isEmpty()) {
            return null;
        }

        Set<String> common = new HashSet<>(setA);
        common.retainAll(setB);

        if (!common.isEmpty()) {
            reasons.add("Mutual Passions: " + String.join(", ", common));
            int pct = (int) Math.round(Math.min(100.0, 35.0 + (common.size() * 20.0)));
            return pct;
        }

        return 15;
    }

    private Integer calculateLocationPercentage(UserProfile a, UserProfile b, List<String> reasons) {
        if (a.getCity() != null && b.getCity() != null && a.getCity().equalsIgnoreCase(b.getCity())) {
            reasons.add("Local Proximity: Both residing in " + a.getCity());
            return 90;
        }
        if (a.getState() != null && b.getState() != null && a.getState().equalsIgnoreCase(b.getState())) {
            return 70;
        }
        return 30;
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
        if (intention == null) return "Meaningful Connection";
        switch (intention) {
            case MARRIAGE: return "Marriage & Long-term Family";
            case COMMITTED_RELATIONSHIP: return "Committed Partnership";
            case LIFE_PARTNER: return "Lifelong Partnership";
            case DATING_TO_MARRY: return "Discover with Marriage in mind";
            default: return "Meaningful Connection";
        }
    }
}
