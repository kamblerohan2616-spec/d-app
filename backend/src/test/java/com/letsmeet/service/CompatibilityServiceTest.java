package com.letsmeet.service;

import com.letsmeet.entity.User;
import com.letsmeet.entity.UserProfile;
import com.letsmeet.entity.enums.Gender;
import com.letsmeet.entity.enums.RelationshipIntention;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class CompatibilityServiceTest {

    private CompatibilityService compatibilityService;

    @BeforeEach
    void setUp() {
        compatibilityService = new CompatibilityService();
    }

    @Test
    @DisplayName("Should compute high compatibility for aligned marriage intention, core values, and lifestyle")
    void testHighCompatibility() {
        User u1 = new User();
        u1.setId(1L);
        UserProfile p1 = new UserProfile(u1);
        p1.setDateOfBirth(LocalDate.of(1992, 5, 10));
        p1.setGender(Gender.MALE);
        p1.setCity("San Francisco");
        p1.setRelationshipIntention(RelationshipIntention.MARRIAGE);
        p1.setCoreValues("Integrity, Empathy, Family, Growth");
        p1.setFamilyPlans("Want children within 2-3 years");
        p1.setLifestyle("Early riser, non-smoker, runner, culinary arts");
        p1.setInterests("Architecture, Classical Music, Sailing");

        User u2 = new User();
        u2.setId(2L);
        UserProfile p2 = new UserProfile(u2);
        p2.setDateOfBirth(LocalDate.of(1994, 8, 20));
        p2.setGender(Gender.FEMALE);
        p2.setCity("San Francisco");
        p2.setRelationshipIntention(RelationshipIntention.MARRIAGE);
        p2.setCoreValues("Integrity, Empathy, Kindness, Family");
        p2.setFamilyPlans("Want children within 2-3 years");
        p2.setLifestyle("Early riser, non-smoker, yoga, culinary arts");
        p2.setInterests("Classical Music, Literature, Sailing");

        CompatibilityService.CompatibilityResult result = compatibilityService.calculateCompatibility(p1, p2);

        assertNotNull(result);
        assertTrue(result.getScore() >= 85, "Compatibility score should be >= 85 for strongly aligned profiles");
        assertFalse(result.getWhyConnect().isEmpty(), "Why connect reasons should be populated");
        assertTrue(result.getWhyConnect().stream().anyMatch(r -> r.contains("Aligned Relationship Intention")));
    }

    @Test
    @DisplayName("Should generate meaningful reasons and lower score for divergent intentions")
    void testDivergentIntentions() {
        User u1 = new User();
        u1.setId(1L);
        UserProfile p1 = new UserProfile(u1);
        p1.setRelationshipIntention(RelationshipIntention.MARRIAGE);
        p1.setCity("New York");
        p1.setCoreValues("Traditional, Faith, Family");
        p1.setFamilyPlans("Want children immediately");
        p1.setLifestyle("Early riser, home cooking, quiet nature");

        User u2 = new User();
        u2.setId(2L);
        UserProfile p2 = new UserProfile(u2);
        p2.setRelationshipIntention(RelationshipIntention.CASUAL);
        p2.setCity("London");
        p2.setCoreValues("Hedonism, Fast paced, Independence");
        p2.setFamilyPlans("Do not want children");
        p2.setLifestyle("Night owl, clubbing, frequent partying");

        CompatibilityService.CompatibilityResult result = compatibilityService.calculateCompatibility(p1, p2);

        assertNotNull(result);
        assertTrue(result.getScore() < 60, "Score should be significantly lower for casual vs marriage across continents");
    }

    @Test
    @DisplayName("Fallback constructor should return null for 5 pillars and never fabricate values")
    void testFallbackConstructorReturnsNullPillars() {
        CompatibilityService.CompatibilityResult res1 = new CompatibilityService.CompatibilityResult(80, List.of("Reason"));
        assertEquals(80, res1.getScore());
        assertNull(res1.getRelationshipIntentions());
        assertNull(res1.getCoreValuesFamily());
        assertNull(res1.getLifestyle());
        assertNull(res1.getInterests());
        assertNull(res1.getProximity());

        CompatibilityService.CompatibilityResult res2 = new CompatibilityService.CompatibilityResult(85, List.of("Reason"), 25);
        assertEquals(85, res2.getScore());
        assertEquals(25, res2.getDistanceKm());
        assertNull(res2.getRelationshipIntentions());
        assertNull(res2.getCoreValuesFamily());
        assertNull(res2.getLifestyle());
        assertNull(res2.getInterests());
        assertNull(res2.getProximity());
    }

    @Test
    @DisplayName("Calculates real 5-pillar breakdown and returns null when data is unavailable")
    void testRealPillarBreakdownAndMissingDataNull() {
        User u1 = new User();
        u1.setId(10L);
        UserProfile p1 = new UserProfile(u1);
        p1.setRelationshipIntention(RelationshipIntention.MARRIAGE);
        p1.setFamilyPlans(null);
        p1.setCoreValues(null);
        p1.setLifestyle(null);
        p1.setInterests(null);
        p1.setCity(null);
        p1.setState(null);

        User u2 = new User();
        u2.setId(20L);
        UserProfile p2 = new UserProfile(u2);
        p2.setRelationshipIntention(RelationshipIntention.MARRIAGE);
        p2.setFamilyPlans(null);
        p2.setCoreValues(null);
        p2.setLifestyle(null);
        p2.setInterests(null);
        p2.setCity(null);
        p2.setState(null);

        CompatibilityService.CompatibilityResult result = compatibilityService.calculateCompatibility(p1, p2);

        assertNotNull(result);
        assertEquals(100, result.getRelationshipIntentions(), "Identical MARRIAGE intentions should be 100%");
        assertNull(result.getCoreValuesFamily(), "Core values should be null when not provided");
        assertNull(result.getLifestyle(), "Lifestyle should be null when not provided");
        assertNull(result.getInterests(), "Interests should be null when not provided");
        assertNull(result.getProximity(), "Proximity should be null when not provided");
    }

    @Test
    @DisplayName("Should return null compatibility score when profiles have insufficient mutual data")
    void testEmptyProfilesReturnNullScore() {
        User u1 = new User();
        u1.setId(50L);
        UserProfile p1 = new UserProfile(u1);
        p1.setRelationshipIntention(null);

        User u2 = new User();
        u2.setId(60L);
        UserProfile p2 = new UserProfile(u2);
        p2.setRelationshipIntention(null);

        CompatibilityService.CompatibilityResult result = compatibilityService.calculateCompatibility(p1, p2);

        assertNotNull(result);
        
        System.out.println("p1 familyPlans: " + p1.getFamilyPlans());
        System.out.println("p1 futureChildren: " + p1.getFutureChildrenPreference());
        System.out.println("p1 remarriageTimeline: " + p1.getRemarriageTimeline());
        System.out.println("p1 coreValues: " + p1.getCoreValues());

        System.out.println("DEBUG score: " + result.getScore() + ", intentions: " + result.getRelationshipIntentions() + ", values: " + result.getCoreValuesFamily() + ", life: " + result.getLifestyle() + ", int: " + result.getInterests() + ", prox: " + result.getProximity());
        assertNull(result.getScore(), "Overall score must be null when there is insufficient mutual data");
        assertNull(result.getRelationshipIntentions(), "Relationship intention must be null");
        assertNull(result.getCoreValuesFamily(), "Core values must be null");
        assertNull(result.getLifestyle(), "Lifestyle must be null");
        assertNull(result.getInterests(), "Interests must be null");
        assertNull(result.getProximity(), "Proximity must be null");
    }

    @Test
    @DisplayName("Null profile inputs should return null score and never fabricate 50%")
    void testNullProfileInputsReturnNullScore() {
        CompatibilityService.CompatibilityResult result = compatibilityService.calculateCompatibility(null, null);
        assertNotNull(result);
        assertNull(result.getScore(), "Must return null score for null profiles");
    }
}
