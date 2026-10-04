package com.amoria.config;

import com.amoria.entity.Interest;
import com.amoria.entity.Like;
import com.amoria.entity.Match;
import com.amoria.entity.Message;
import com.amoria.entity.Role;
import com.amoria.entity.SubscriptionPlan;
import com.amoria.entity.User;
import com.amoria.entity.UserPhoto;
import com.amoria.entity.UserPreference;
import com.amoria.entity.UserProfile;
import com.amoria.entity.enums.ActionType;
import com.amoria.entity.enums.Gender;
import com.amoria.entity.enums.MessageType;
import com.amoria.entity.enums.RelationshipIntention;
import com.amoria.entity.enums.UserStatus;
import com.amoria.repository.InterestRepository;
import com.amoria.repository.LikeRepository;
import com.amoria.repository.MatchRepository;
import com.amoria.repository.MessageRepository;
import com.amoria.repository.RoleRepository;
import com.amoria.repository.SubscriptionPlanRepository;
import com.amoria.repository.UserPhotoRepository;
import com.amoria.repository.UserPreferenceRepository;
import com.amoria.repository.UserProfileRepository;
import com.amoria.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final UserProfileRepository profileRepository;
    private final UserPreferenceRepository preferenceRepository;
    private final UserPhotoRepository photoRepository;
    private final InterestRepository interestRepository;
    private final SubscriptionPlanRepository planRepository;
    private final LikeRepository likeRepository;
    private final MatchRepository matchRepository;
    private final MessageRepository messageRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepository,
                      RoleRepository roleRepository,
                      UserProfileRepository profileRepository,
                      UserPreferenceRepository preferenceRepository,
                      UserPhotoRepository photoRepository,
                      InterestRepository interestRepository,
                      SubscriptionPlanRepository planRepository,
                      LikeRepository likeRepository,
                      MatchRepository matchRepository,
                      MessageRepository messageRepository,
                      PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.profileRepository = profileRepository;
        this.preferenceRepository = preferenceRepository;
        this.photoRepository = photoRepository;
        this.interestRepository = interestRepository;
        this.planRepository = planRepository;
        this.likeRepository = likeRepository;
        this.matchRepository = matchRepository;
        this.messageRepository = messageRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        log.info("Checking Amoria database initialization and seeding...");

        // 1. Seed Roles
        Role roleUser = seedRole("ROLE_USER", "Standard Amoria Member");
        Role roleAdmin = seedRole("ROLE_ADMIN", "Amoria Concierge & Platform Administrator");
        Role roleSuperAdmin = seedRole("ROLE_SUPER_ADMIN", "Super Administrator");

        // 2. Seed Subscription Plans
        seedPlans();

        // 3. Seed Standard Interests
        seedInterests();

        // 4. Seed Admin User
        if (!userRepository.existsByEmail("admin@amoria.com")) {
            User admin = new User();
            admin.setEmail("admin@amoria.com");
            admin.setPasswordHash(passwordEncoder.encode("Admin@Amoria2026"));
            admin.setFullName("Amoria Lead Concierge");
            admin.setStatus(UserStatus.ACTIVE);
            admin.setVerified(true);
            admin.setRoles(new HashSet<>(Arrays.asList(roleUser, roleAdmin, roleSuperAdmin)));
            userRepository.save(admin);

            UserProfile adminProfile = profileRepository.findByUserId(admin.getId()).orElseGet(() -> new UserProfile(admin));
            adminProfile.setDateOfBirth(LocalDate.of(1990, 5, 15));
            adminProfile.setGender(Gender.OTHER);
            adminProfile.setCity("San Francisco");
            adminProfile.setState("CA");
            adminProfile.setCountry("United States");
            adminProfile.setOccupation("Head of Trust & Safety");
            adminProfile.setRelationshipIntention(RelationshipIntention.COMMITTED_RELATIONSHIP);
            adminProfile.setBio("Platform oversight, trust, concierge stewardship, and community standards.");
            profileRepository.save(adminProfile);

            log.info("Created Admin account: admin@amoria.com / Admin@Amoria2026");
        }

        // 5. Seed Test Demo Members if empty
        if (userRepository.count() <= 1) {
            seedDemoMembers(roleUser);
        }
    }

    private Role seedRole(String name, String description) {
        return roleRepository.findByName(name).orElseGet(() -> roleRepository.save(new Role(name, description)));
    }

    private void seedPlans() {
        if (planRepository.count() == 0) {
            planRepository.save(new SubscriptionPlan("Free Tier", "Essential intentional dating", BigDecimal.ZERO, "MONTHLY", 5, 2, false, false));
            planRepository.save(new SubscriptionPlan("Amoria Plus", "Expanded daily dossiers & read receipts", new BigDecimal("29.00"), "MONTHLY", 15, 10, true, false));
            planRepository.save(new SubscriptionPlan("Amoria Premium", "Unlimited dossiers, travel passport & priority concierge", new BigDecimal("49.00"), "MONTHLY", 9999, 9999, true, true));
            planRepository.save(new SubscriptionPlan("Concierge Elite", "Bespoke human matchmaking & curated quarterly introductions", new BigDecimal("99.00"), "MONTHLY", 9999, 9999, true, true));
            log.info("Seeded subscription plans");
        }
    }

    private void seedInterests() {
        if (interestRepository.count() == 0) {
            String[] interests = {
                    "Architecture & Design", "Classical Music", "Philosophy & Literature", "Contemporary Art",
                    "Culinary Exploration", "Wine & Viniculture", "Sailing & Ocean", "Hiking & Trail",
                    "Tennis", "Mindfulness & Meditation", "Global Travel", "Astronomy & Science", "Opera & Theatre"
            };
            for (String name : interests) {
                interestRepository.save(new Interest(name, "LIFESTYLE"));
            }
            log.info("Seeded interests");
        }
    }

    private void seedDemoMembers(Role userRole) {
        log.info("Seeding high-fidelity intentional profiles...");

        // User 1: Julian
        User julian = createMember("julian.vance@amoria.test", "Julian Vance", userRole);
        UserProfile pJulian = createProfile(julian, LocalDate.of(1992, 4, 18), Gender.MALE, "San Francisco", "CA",
                "Senior Principal Architect", "Master of Architecture, Columbia Univ.",
                RelationshipIntention.MARRIAGE,
                "Integrity, Empathy, Lifelong Growth, Family First",
                "Want children within 2-3 years, deeply family-focused",
                "Morning runner, quiet weekends in Sonoma, passion for slow cooking, non-smoker",
                "Architecture, Classical Music, Sailing, Culinary Arts",
                "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop",
                "Dedicated to designing timeless spaces and building an enduring, emotionally grounded partnership. Looking for someone who values deep conversations, intellectual curiosity, and shared Sunday mornings with espresso and classical music.");

        // User 2: Elena
        User elena = createMember("elena.rostova@amoria.test", "Elena Rostova", userRole);
        UserProfile pElena = createProfile(elena, LocalDate.of(1994, 9, 25), Gender.FEMALE, "San Francisco", "CA",
                "Classical Concert Pianist & Curator", "Juilliard School of Music",
                RelationshipIntention.COMMITTED_RELATIONSHIP,
                "Integrity, Authenticity, Creative Passion, Empathy",
                "Open to children, focused on partnership foundation",
                "Pilates, art museum strolls, herbal tea, mindful meditation, non-smoker",
                "Contemporary Art, Classical Music, Philosophy, Global Travel",
                "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=800&auto=format&fit=crop",
                "Balancing the rhythm of concert tours with peaceful domestic rituals. Seeking a thoughtful, intentional gentleman who understands artistic dedication and values emotional vulnerability.");

        // User 3: Claire
        User claire = createMember("claire.dubois@amoria.test", "Claire Dubois", userRole);
        UserProfile pClaire = createProfile(claire, LocalDate.of(1993, 2, 11), Gender.FEMALE, "San Francisco", "CA",
                "Biotechnology Research Director", "Ph.D. Molecular Biology, Stanford Univ.",
                RelationshipIntention.MARRIAGE,
                "Integrity, Intellectual Rigor, Kindness, Family",
                "Definitely want children, close-knit family values",
                "Distance runner, ocean kayaking, voracious reader, non-smoker",
                "Astronomy & Science, Hiking & Trail, Tennis, Wine & Viniculture",
                "https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=800&auto=format&fit=crop",
                "Fascinated by scientific discovery and equally committed to finding a life partner who brings kindness, laughter, and intellectual vitality into everyday moments.");

        // User 4: Sophie
        User sophie = createMember("sophie.laurent@amoria.test", "Sophie Laurent", userRole);
        UserProfile pSophie = createProfile(sophie, LocalDate.of(1995, 7, 3), Gender.FEMALE, "Berkeley", "CA",
                "Environmental Policy Advisor", "M.P.P. UC Berkeley",
                RelationshipIntention.COMMITTED_RELATIONSHIP,
                "Kindness, Environmental Stewardship, Lifelong Growth",
                "Open to children in the future",
                "Farmers markets, backpacking, ceramics, plant-based culinary",
                "Hiking & Trail, Mindfulness & Meditation, Architecture, Global Travel",
                "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=800&auto=format&fit=crop",
                "Working on regenerative urban sustainability. Passionate about mindful living, thoughtful design, and exploring remote coastal trails with someone who feels like home.");

        // User 5: Marcus
        User marcus = createMember("marcus.sterling@amoria.test", "Marcus Sterling", userRole);
        UserProfile pMarcus = createProfile(marcus, LocalDate.of(1991, 11, 20), Gender.MALE, "San Francisco", "CA",
                "Managing Director, Clean Energy Fund", "MBA, Harvard Business School",
                RelationshipIntention.MARRIAGE,
                "Integrity, Family First, Discipline, Generosity",
                "Want children, active family traditions",
                "Triathlons, vintage watches, chess, early riser",
                "Tennis, Sailing & Ocean, Philosophy, Wine & Viniculture",
                "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=800&auto=format&fit=crop",
                "Purpose-driven and grounded. I value candid vulnerability, family warmth, and building a shared future defined by mutual respect and high standards.");

        // Seed mutual match between Julian and Elena so chat and matches screen have live data
        Like like1 = new Like(julian, elena, ActionType.LIKE);
        Like like2 = new Like(elena, julian, ActionType.LIKE);
        likeRepository.save(like1);
        likeRepository.save(like2);

        Match match = new Match(julian, elena, 96);
        match.setActive(true);
        match.setLastMessageAt(LocalDateTime.now().minusHours(2));
        Match savedMatch = matchRepository.save(match);

        Message msg1 = new Message(savedMatch, julian, "Hello Elena. Your reflection on classical interpretation resonated deeply with me.", MessageType.TEXT);
        Message msg2 = new Message(savedMatch, elena, "Thank you, Julian. The acoustic balance in architecture mirrors musical counterpoint closely.", MessageType.TEXT);
        Message msg3 = new Message(savedMatch, julian, "I couldn't agree more. Would you be open to an espresso at Blue Bottle this Saturday to discuss further?", MessageType.TEXT);
        messageRepository.save(msg1);
        messageRepository.save(msg2);
        messageRepository.save(msg3);

        log.info("Seeded demo members, mutual match, and initial conversation.");
    }

    private User createMember(String email, String name, Role role) {
        User user = new User();
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode("AmoriaDemo2026!"));
        user.setFullName(name);
        user.setStatus(UserStatus.ACTIVE);
        user.setVerified(true);
        user.setRoles(new HashSet<>(Collections.singletonList(role)));
        return userRepository.save(user);
    }

    private UserProfile createProfile(User user, LocalDate dob, Gender gender, String city, String state,
                                      String occupation, String education, RelationshipIntention intention,
                                      String values, String family, String lifestyle, String interests,
                                      String photoUrl, String bio) {
        UserProfile p = profileRepository.findByUserId(user.getId()).orElseGet(() -> new UserProfile(user));
        p.setDateOfBirth(dob);
        p.setGender(gender);
        p.setCity(city);
        p.setState(state);
        p.setCountry("United States");
        p.setOccupation(occupation);
        p.setEducation(education);
        p.setRelationshipIntention(intention);
        p.setCoreValues(values);
        p.setFamilyPlans(family);
        p.setLifestyle(lifestyle);
        p.setInterests(interests);
        p.setPrimaryPhotoUrl(photoUrl);
        p.setBio(bio);
        p.setProfileCompletionPercentage(95);
        UserProfile saved = profileRepository.save(p);

        // Photo
        UserPhoto photo = new UserPhoto(saved, photoUrl, true, false, 1);
        photo.setApproved(true);
        photoRepository.save(photo);

        // Preferences
        UserPreference pref = preferenceRepository.findByUserId(user.getId()).orElseGet(() -> new UserPreference(user));
        pref.setPreferredGender(gender == Gender.MALE ? Gender.FEMALE : Gender.MALE);
        pref.setPreferredMinAge(24);
        pref.setPreferredMaxAge(38);
        pref.setRelationshipIntention(intention);
        preferenceRepository.save(pref);

        return saved;
    }
}
