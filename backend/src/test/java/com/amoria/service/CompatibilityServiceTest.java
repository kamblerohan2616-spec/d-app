package com.amoria.service;

import com.amoria.entity.User;
import com.amoria.entity.UserProfile;
import com.amoria.entity.enums.Gender;
import com.amoria.entity.enums.RelationshipIntention;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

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
}
