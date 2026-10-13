package com.letsmeet.entity.enums;

public enum RelationshipIntention {
    // Legacy values (kept for backward compatibility with existing DB rows)
    MARRIAGE,
    MARRIAGE_1_2_YRS,
    COMMITTED_RELATIONSHIP,
    COMMITTED_PARTNERSHIP,
    INTENTIONAL_LONG_TERM,
    LIFE_PARTNER,
    DATING_TO_MARRY,
    CLEAR_HORIZON,
    CASUAL,

    // 8 Official Let's Meet Connection & Relationship Intentions
    FRIENDSHIP_SOCIAL,
    BUSINESS_NETWORKING,
    PROFESSIONAL_COLLABORATION,
    CAREER_MENTORSHIP,
    EVENTS_MEETUPS,
    SHARED_INTERESTS_HOBBIES,
    COMMUNITY_LOCAL,
    MEANINGFUL_PERSONAL,

    // Additional connection categories (supported for backward compatibility)
    BUSINESS_MEETINGS,
    PROFESSIONAL_NETWORKING,
    SOCIAL_CONNECTIONS,
    REAL_LIFE_MEETUPS,
    COFFEE_MEETUPS,
    STUDY_GROUPS,
    TRAVEL_BUDDIES,
    FITNESS_PARTNERS;

    /**
     * Returns a user-friendly display label for UI rendering.
     */
    public String getDisplayLabel() {
        switch (this) {
            case FRIENDSHIP_SOCIAL: return "Friendship & Social Connections";
            case BUSINESS_NETWORKING: return "Business Networking";
            case PROFESSIONAL_COLLABORATION: return "Professional Collaboration";
            case CAREER_MENTORSHIP: return "Career & Mentorship";
            case EVENTS_MEETUPS: return "Events & Meetups";
            case SHARED_INTERESTS_HOBBIES: return "Shared Interests & Hobbies";
            case COMMUNITY_LOCAL: return "Community & Local Connections";
            case MEANINGFUL_PERSONAL: return "Meaningful Personal Connections";
            case BUSINESS_MEETINGS: return "Business Meetings";
            case PROFESSIONAL_NETWORKING: return "Professional Networking";
            case SOCIAL_CONNECTIONS: return "Social Connections";
            case REAL_LIFE_MEETUPS: return "Real-Life Meetups";
            case COFFEE_MEETUPS: return "Coffee Meetups";
            case STUDY_GROUPS: return "Study Groups";
            case TRAVEL_BUDDIES: return "Travel Buddies";
            case FITNESS_PARTNERS: return "Fitness Partners";
            case MARRIAGE: return "Marriage";
            case COMMITTED_RELATIONSHIP: return "Committed Relationship";
            case CASUAL: return "Casual";
            default: return name().replace('_', ' ');
        }
    }
}
