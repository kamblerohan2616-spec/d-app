package com.letsmeet.config;

import com.letsmeet.entity.Interest;
import com.letsmeet.entity.Like;
import com.letsmeet.entity.Match;
import com.letsmeet.entity.Message;
import com.letsmeet.entity.Role;
import com.letsmeet.entity.SubscriptionPlan;
import com.letsmeet.entity.User;
import com.letsmeet.entity.UserPhoto;
import com.letsmeet.entity.UserPreference;
import com.letsmeet.entity.UserProfile;
import com.letsmeet.entity.enums.ActionType;
import com.letsmeet.entity.enums.Gender;
import com.letsmeet.entity.enums.MessageType;
import com.letsmeet.entity.enums.RelationshipIntention;
import com.letsmeet.entity.enums.UserStatus;
import com.letsmeet.repository.InterestRepository;
import com.letsmeet.repository.LikeRepository;
import com.letsmeet.repository.MatchRepository;
import com.letsmeet.repository.MessageRepository;
import com.letsmeet.repository.RoleRepository;
import com.letsmeet.repository.SubscriptionPlanRepository;
import com.letsmeet.repository.UserPhotoRepository;
import com.letsmeet.repository.UserPreferenceRepository;
import com.letsmeet.repository.UserProfileRepository;
import com.letsmeet.repository.UserRepository;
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
    private final com.letsmeet.repository.MeetupCategoryRepository meetupCategoryRepository;
    private final com.letsmeet.repository.MeetupRepository meetupRepository;
    private final com.letsmeet.repository.MeetupTicketTypeRepository meetupTicketTypeRepository;
    private final org.springframework.jdbc.core.JdbcTemplate jdbcTemplate;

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
                      PasswordEncoder passwordEncoder,
                      com.letsmeet.repository.MeetupCategoryRepository meetupCategoryRepository,
                      com.letsmeet.repository.MeetupRepository meetupRepository,
                      com.letsmeet.repository.MeetupTicketTypeRepository meetupTicketTypeRepository,
                      org.springframework.jdbc.core.JdbcTemplate jdbcTemplate) {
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
        this.meetupCategoryRepository = meetupCategoryRepository;
        this.meetupRepository = meetupRepository;
        this.meetupTicketTypeRepository = meetupTicketTypeRepository;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    @Transactional
    public void run(String... args) {
        log.info("Checking Let's Meet database initialization and seeding...");

        // Ensure payments.status column allows all statuses including UNDER_REVIEW and VERIFIED
        try {
            jdbcTemplate.execute("ALTER TABLE payments ALTER COLUMN status VARCHAR(50)");
            log.info("Altered payments.status column to VARCHAR(50)");
        } catch (Exception ex) {
            log.debug("Note on payments.status column alteration: {}", ex.getMessage());
        }

        // 1. Seed Roles
        Role roleUser = seedRole("ROLE_USER", "Standard Let's Meet Member");
        Role roleAdmin = seedRole("ROLE_ADMIN", "Let's Meet Concierge & Platform Administrator");
        Role roleSuperAdmin = seedRole("ROLE_SUPER_ADMIN", "Super Administrator");

        // 2. Seed Subscription Plans
        seedPlans();

        // 3. Seed Standard Interests
        seedInterests();

        // 4. Seed Admin User
        if (!userRepository.existsByEmail("admin@letsmeet.com")) {
            User admin = new User();
            admin.setEmail("admin@letsmeet.com");
            admin.setPasswordHash(passwordEncoder.encode("Admin@LetsMeet2026"));
            admin.setFullName("Let's Meet Lead Concierge");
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
            adminProfile.setRelationshipIntention(RelationshipIntention.COMMUNITY_LOCAL);
            adminProfile.setBio("Platform oversight, trust, concierge stewardship, and community standards.");
            profileRepository.save(adminProfile);

            log.info("Created Admin account: admin@letsmeet.com / Admin@LetsMeet2026");
        }

        // 5. Seed Test Demo Members if empty
        if (userRepository.count() <= 1) {
            seedDemoMembers(roleUser);
        }

        // 6. Seed Meetups if empty
        User adminUser = userRepository.findByEmail("admin@letsmeet.com").orElse(null);
        if (adminUser != null) {
            seedMeetups(adminUser);
        }
    }

    private Role seedRole(String name, String description) {
        return roleRepository.findByName(name).orElseGet(() -> roleRepository.save(new Role(name, description)));
    }

    private void seedPlans() {
        // 1. Synchronize Free Tier
        SubscriptionPlan free = planRepository.findByCode("FREE").orElse(null);
        if (free == null) {
            free = new SubscriptionPlan("Free Community Pass", "Essential community discovery & meetup browsing", BigDecimal.ZERO, "MONTHLY", 10, 5, false, false);
            free.setCode("FREE");
            free.setDisplayOrder(0);
            free.setIsFeatured(false);
            free.setDurationDays(3650);
            free.setFeatures("[\"Standard community directory browsing\",\"Access to free community meetups\",\"Public meetup calendar access\"]");
            free.setFemaleMonthlyPrice(BigDecimal.ZERO);
            free.setFemaleAnnualPrice(BigDecimal.ZERO);
            planRepository.save(free);
        } else {
            free.setName("Free Community Pass");
            free.setDescription("Essential community discovery & meetup browsing");
            free.setMonthlyPrice(BigDecimal.ZERO);
            free.setAnnualPrice(BigDecimal.ZERO);
            free.setFemaleMonthlyPrice(BigDecimal.ZERO);
            free.setFemaleAnnualPrice(BigDecimal.ZERO);
            free.setIsActive(true);
            free.setIsPublic(true);
            free.setDisplayOrder(0);
            free.setFeatures("[\"Standard community directory browsing\",\"Access to free community meetups\",\"Public meetup calendar access\"]");
            planRepository.save(free);
        }

        // 2. Synchronize Single Paid Model: Let's Meet Pro Pass (Uniform ₹499/mo for all members)
        SubscriptionPlan premium = planRepository.findByCode("PREMIUM").orElse(null);
        if (premium == null) {
            premium = new SubscriptionPlan("Let's Meet Pro Pass", "All-access community membership with unlimited meetup passes, verified networking directory, and priority reservations", new BigDecimal("499.00"), "MONTHLY", 9999, 9999, true, true);
            premium.setCode("PREMIUM");
            premium.setDisplayOrder(1);
            premium.setIsFeatured(true);
            premium.setDurationDays(30);
            premium.setMonthlyPrice(new BigDecimal("499.00"));
            premium.setAnnualPrice(new BigDecimal("4990.00"));
            premium.setFemaleMonthlyPrice(new BigDecimal("499.00"));
            premium.setFemaleAnnualPrice(new BigDecimal("4990.00"));
            premium.setIsActive(true);
            premium.setIsPublic(true);
            premium.setFeatures("[\"Unlimited community meetup & event registrations\",\"Full access to verified member directory\",\"Priority RSVP & early bird passes\",\"Direct coffee chat & collaboration requests\",\"Access to curated professional workshops\",\"Exclusive community host privileges\"]");
            planRepository.save(premium);
        } else {
            premium.setName("Let's Meet Pro Pass");
            premium.setDescription("All-access community membership with unlimited meetup passes, verified networking directory, and priority reservations");
            premium.setMonthlyPrice(new BigDecimal("499.00"));
            premium.setAnnualPrice(new BigDecimal("4990.00"));
            premium.setFemaleMonthlyPrice(new BigDecimal("499.00"));
            premium.setFemaleAnnualPrice(new BigDecimal("4990.00"));
            premium.setIsActive(true);
            premium.setIsPublic(true);
            premium.setIsFeatured(true);
            premium.setDisplayOrder(1);
            premium.setFeatures("[\"Unlimited community meetup & event registrations\",\"Full access to verified member directory\",\"Priority RSVP & early bird passes\",\"Direct coffee chat & collaboration requests\",\"Access to curated professional workshops\",\"Exclusive community host privileges\"]");
            planRepository.save(premium);
        }

        // 3. Deactivate old plus and elite tiers so only 1 paid tier is ever offered
        planRepository.findByCode("PLUS").ifPresent(p -> {
            p.setIsActive(false);
            p.setIsPublic(false);
            planRepository.save(p);
        });
        planRepository.findByCode("ELITE").ifPresent(p -> {
            p.setIsActive(false);
            p.setIsPublic(false);
            planRepository.save(p);
        });

        log.info("Synchronized single Let's Meet Pro Pass subscription model: ₹499/mo (Uniform pricing for all members)");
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
        log.info("Seeding verified community & professional networking profiles...");

        // User 1: Julian
        User julian = createMember("julian.vance@letsmeet.test", "Julian Vance", userRole);
        UserProfile pJulian = createProfile(julian, LocalDate.of(1992, 4, 18), Gender.MALE, "San Francisco", "CA",
                "Senior Principal Architect", "Master of Architecture, Columbia Univ.",
                RelationshipIntention.BUSINESS_NETWORKING,
                "Design Excellence, Sustainable Urbanism, Mentorship",
                "Community Builder & Mentor",
                "Architecture sketches, morning trail runs, specialty coffee roasts, non-smoker",
                "Architecture & Design, Contemporary Art, Sailing & Ocean, Culinary Exploration",
                "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop",
                "Principal Architect designing sustainable community spaces and civic hubs. Looking to connect with urban planners, interior designers, and fellow creators for collaborative design salons and local cultural meetups.");

        // User 2: Elena
        User elena = createMember("elena.rostova@letsmeet.test", "Elena Rostova", userRole);
        UserProfile pElena = createProfile(elena, LocalDate.of(1994, 9, 25), Gender.FEMALE, "San Francisco", "CA",
                "Classical Concert Pianist & Curator", "Juilliard School of Music",
                RelationshipIntention.COMMUNITY_LOCAL,
                "Creative Expression, Community Arts, Musical Education",
                "Arts Advocate & Youth Mentor",
                "Classical vinyl sessions, gallery curations, mindful morning walks, herbal tea",
                "Classical Music, Philosophy & Literature, Contemporary Art, Global Travel",
                "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=800&auto=format&fit=crop",
                "Concert pianist and community arts curator organizing chamber music evenings and creative circles across the Bay Area. Always keen to meet fellow musicians, writers, and cultural hosts.");

        // User 3: Claire
        User claire = createMember("claire.dubois@letsmeet.test", "Claire Dubois", userRole);
        UserProfile pClaire = createProfile(claire, LocalDate.of(1993, 2, 11), Gender.FEMALE, "San Francisco", "CA",
                "Biotechnology Research Director", "Ph.D. Molecular Biology, Stanford Univ.",
                RelationshipIntention.PROFESSIONAL_COLLABORATION,
                "Scientific Rigor, Open Source Science, Women in STEM",
                "STEM Mentorship & Education",
                "Distance running, ocean kayaking, science book clubs, non-smoker",
                "Astronomy & Science, Hiking & Trail, Tennis, Wine & Viniculture",
                "https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=800&auto=format&fit=crop",
                "Biotechnology research director working on targeted cellular therapies. Keen to network with bioinformatics engineers, academic researchers, and science communicators for roundtables and panels.");

        // User 4: Sophie
        User sophie = createMember("sophie.laurent@letsmeet.test", "Sophie Laurent", userRole);
        UserProfile pSophie = createProfile(sophie, LocalDate.of(1995, 7, 3), Gender.FEMALE, "Berkeley", "CA",
                "Environmental Policy Advisor", "M.P.P. UC Berkeley",
                RelationshipIntention.SHARED_INTERESTS_HOBBIES,
                "Environmental Policy, Climate Resilience, Urban Forestry",
                "Community Organizer",
                "Organic farming, ceramic pottery, outdoor backpacking, plant-based culinary",
                "Hiking & Trail, Mindfulness & Meditation, Architecture & Design, Global Travel",
                "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=800&auto=format&fit=crop",
                "Environmental policy consultant championing clean mobility and community solar projects. Excited to connect with climate tech founders, hikers, and weekend trail restoration volunteers.");

        // User 5: Marcus
        User marcus = createMember("marcus.sterling@letsmeet.test", "Marcus Sterling", userRole);
        UserProfile pMarcus = createProfile(marcus, LocalDate.of(1991, 11, 20), Gender.MALE, "San Francisco", "CA",
                "Managing Director, Clean Energy Fund", "MBA, Harvard Business School",
                RelationshipIntention.CAREER_MENTORSHIP,
                "Ethical Investing, Clean Energy, Early-Stage Mentorship",
                "Social Impact Advisor",
                "Triathlons, vintage watches, chess strategy, early riser",
                "Tennis, Sailing & Ocean, Philosophy & Literature, Wine & Viniculture",
                "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=800&auto=format&fit=crop",
                "Clean energy venture partner and angel investor supporting sustainability tech startups. Available for founder mentorship, climate tech fireside chats, and community networking circles.");

        // Seed connection between Julian and Elena so directory and chat screen have active demonstration data
        Like like1 = new Like(julian, elena, ActionType.LIKE);
        Like like2 = new Like(elena, julian, ActionType.LIKE);
        likeRepository.save(like1);
        likeRepository.save(like2);

        Match match = new Match(julian, elena, 96);
        match.setActive(true);
        match.setLastMessageAt(LocalDateTime.now().minusHours(2));
        Match savedMatch = matchRepository.save(match);

        Message msg1 = new Message(savedMatch, julian, "Hi Elena, really enjoyed your work on the community acoustic installation. Would love to collaborate on the upcoming Arts Meetup.", MessageType.TEXT);
        Message msg2 = new Message(savedMatch, elena, "Thank you, Julian! The spatial acoustics in your latest community hall project were brilliant. We should definitely coordinate on the agenda.", MessageType.TEXT);
        Message msg3 = new Message(savedMatch, julian, "Sounds wonderful. Let's sync up at the Heritage Café Walk or set up a brief coffee chat this week.", MessageType.TEXT);
        messageRepository.save(msg1);
        messageRepository.save(msg2);
        messageRepository.save(msg3);

        log.info("Seeded demo members, community connection, and initial collaboration messages.");
    }

    private User createMember(String email, String name, Role role) {
        User user = new User();
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode("LetsMeetDemo2026!"));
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

    private void seedMeetups(User admin) {
        // Ensure 5 core categories
        seedCategories();

        if (meetupRepository.count() == 0) {
            log.info("Seeding initial high-quality Let's Meet Meetups across all 5 pillars...");
            LocalDateTime now = LocalDateTime.now();

            // 1. City Explorer (EXPLORE)
            com.letsmeet.entity.Meetup m1 = new com.letsmeet.entity.Meetup();
            m1.setTitle("Heritage Café Trail & Old Town Photography Walk");
            m1.setSlug("heritage-cafe-trail-photography-walk");
            m1.setCategoryCode("EXPLORE");
            m1.setSubcategory("Café Hopping & Architecture");
            m1.setShortSummary("Curated morning walk exploring restored Art Deco cafes, heritage lanes, and urban photography.");
            m1.setDescription("Join fellow architecture enthusiasts and curious city explorers on a relaxed morning walk through historic streets. We will visit three heritage cafes, taste artisanal brews, and capture the charm of Art Deco colonial facades under the guidance of a local photographer.");
            m1.setCoverImageUrl("https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=1200&auto=format&fit=crop");
            m1.setCity("Mumbai");
            m1.setVenueName("Bake House Café, Kala Ghoda");
            m1.setVenueAddress("12 Ropewalk Lane, Kala Ghoda, Fort, Mumbai 400001");
            m1.setMapLink("https://maps.google.com");
            m1.setMeetingInstructions("Meet at the café entrance by 8:45 AM. Wear comfortable walking shoes.");
            m1.setStartDateTime(now.plusDays(4).withHour(9).withMinute(0));
            m1.setEndDateTime(now.plusDays(4).withHour(12).withMinute(30));
            m1.setRegistrationDeadline(now.plusDays(3).withHour(23).withMinute(59));
            m1.setTotalCapacity(25);
            m1.setRemainingCapacity(25);
            m1.setStatus(com.letsmeet.entity.enums.MeetupStatus.PUBLISHED);
            m1.setPublishedAt(now);
            m1.setCreatedBy(admin);
            m1.setAgenda("09:00 AM - Welcome & Espresso Introduction\n10:00 AM - Guided Photography Walk through Fort\n11:30 AM - Artisan Pastry & Reflections at Subko Bandra");
            m1.setRules("Open to all skill levels. Bring your smartphone or DSLR. Respect local residents.");
            com.letsmeet.entity.Meetup saved1 = meetupRepository.save(m1);

            createTicketType(saved1, "Early Bird Pass", "Discounted admission for early registrations", new BigDecimal("499.00"), 10);
            createTicketType(saved1, "Standard Admission", "Regular pass including all café tastings", new BigDecimal("799.00"), 15);

            // 2. Common Interests (CONNECT)
            com.letsmeet.entity.Meetup m2 = new com.letsmeet.entity.Meetup();
            m2.setTitle("Acoustic Vinyl Listening & Thoughtful Book Circle");
            m2.setSlug("acoustic-vinyl-listening-book-circle");
            m2.setCategoryCode("CONNECT");
            m2.setSubcategory("Music, Vinyl & Literature");
            m2.setShortSummary("Intimate listening session featuring rare jazz and folk vinyl pressings followed by reflective literary discussion.");
            m2.setDescription("An unplugged evening for music lovers and bibliophiles. We gather around vintage turntables to listen to complete album sides in contemplative silence, followed by warm, guided conversations on philosophy, literature, and our favorite book recommendations.");
            m2.setCoverImageUrl("https://images.unsplash.com/photo-1539185441755-769473a23570?q=80&w=1200&auto=format&fit=crop");
            m2.setCity("Bengaluru");
            m2.setVenueName("The Listening Room Studio");
            m2.setVenueAddress("742 12th Main Road, HAL 2nd Stage, Indiranagar, Bengaluru 560038");
            m2.setMeetingInstructions("Please arrive 10 minutes prior to session commencement.");
            m2.setStartDateTime(now.plusDays(6).withHour(18).withMinute(30));
            m2.setEndDateTime(now.plusDays(6).withHour(21).withMinute(0));
            m2.setRegistrationDeadline(now.plusDays(5).withHour(22).withMinute(0));
            m2.setTotalCapacity(20);
            m2.setRemainingCapacity(20);
            m2.setStatus(com.letsmeet.entity.enums.MeetupStatus.PUBLISHED);
            m2.setPublishedAt(now);
            m2.setCreatedBy(admin);
            m2.setAgenda("06:30 PM - Welcome herbal tea & greetings\n07:00 PM - Side A vinyl listening in silence\n07:45 PM - Literary reflections & open book exchange");
            com.letsmeet.entity.Meetup saved2 = meetupRepository.save(m2);

            createTicketType(saved2, "Complimentary Pass", "Complimentary community pass (Limited capacity)", BigDecimal.ZERO, 5);
            createTicketType(saved2, "Standard Pass", "Includes vinyl studio access & artisanal beverages", new BigDecimal("650.00"), 15);

            // 3. Business & Networking (GROW)
            com.letsmeet.entity.Meetup m3 = new com.letsmeet.entity.Meetup();
            m3.setTitle("Founders & Creative Directors Collaborative Roundtable");
            m3.setSlug("founders-creative-directors-collaborative-roundtable");
            m3.setCategoryCode("GROW");
            m3.setSubcategory("Entrepreneurship & Design");
            m3.setShortSummary("Curated small-group discussions on ethical scaling, product architecture, and leadership.");
            m3.setDescription("A high-signal, zero-pitch gathering designed exclusively for tech founders, creative directors, and independent builders. Share genuine operational roadblocks, explore strategic collaborations, and exchange candid insights over dinner.");
            m3.setCoverImageUrl("https://images.unsplash.com/photo-1515187029135-18ee286d815b?q=80&w=1200&auto=format&fit=crop");
            m3.setCity("Delhi NCR");
            m3.setVenueName("The Quorum Club");
            m3.setVenueAddress("Level 1, Two Horizon Center, Golf Course Road, Gurugram 122002");
            m3.setStartDateTime(now.plusDays(8).withHour(19).withMinute(0));
            m3.setEndDateTime(now.plusDays(8).withHour(22).withMinute(0));
            m3.setRegistrationDeadline(now.plusDays(7).withHour(20).withMinute(0));
            m3.setTotalCapacity(18);
            m3.setRemainingCapacity(18);
            m3.setStatus(com.letsmeet.entity.enums.MeetupStatus.PUBLISHED);
            m3.setPublishedAt(now);
            m3.setCreatedBy(admin);
            com.letsmeet.entity.Meetup saved3 = meetupRepository.save(m3);

            createTicketType(saved3, "Executive Pass", "Includes private dining & curated attendee roster", new BigDecimal("1499.00"), 18);

            // 4. Social & Friendship (BELONG)
            com.letsmeet.entity.Meetup m4 = new com.letsmeet.entity.Meetup();
            m4.setTitle("New-to-City Sunday Brunch & Community Social");
            m4.setSlug("new-to-city-sunday-brunch-community-social");
            m4.setCategoryCode("BELONG");
            m4.setSubcategory("Brunch & Social Mixer");
            m4.setShortSummary("Warm, welcoming Sunday brunch created specifically for recent transplants and thoughtful locals.");
            m4.setDescription("Moving to a bustling metropolis can feel daunting. This relaxed Sunday gathering connects you with accomplished, warm-hearted professionals who also value authentic local friendships, shared dinners, and weekend plans.");
            m4.setCoverImageUrl("https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1200&auto=format&fit=crop");
            m4.setCity("Mumbai");
            m4.setVenueName("Toast & Tonic");
            m4.setVenueAddress("Unit 1, Ground Floor, Jet Airways-Godrej BKC, Bandra Kurla Complex, Mumbai 400051");
            m4.setStartDateTime(now.plusDays(10).withHour(11).withMinute(30));
            m4.setEndDateTime(now.plusDays(10).withHour(14).withMinute(30));
            m4.setRegistrationDeadline(now.plusDays(9).withHour(23).withMinute(0));
            m4.setTotalCapacity(30);
            m4.setRemainingCapacity(30);
            m4.setStatus(com.letsmeet.entity.enums.MeetupStatus.PUBLISHED);
            m4.setPublishedAt(now);
            m4.setCreatedBy(admin);
            com.letsmeet.entity.Meetup saved4 = meetupRepository.save(m4);

            createTicketType(saved4, "Complimentary Community Pass", "First-time attendee welcome ticket", BigDecimal.ZERO, 10);
            createTicketType(saved4, "Standard Brunch Pass", "Includes curated 3-course brunch & mocktails", new BigDecimal("999.00"), 20);

            // 5. Learning & Skills (LEARN)
            com.letsmeet.entity.Meetup m5 = new com.letsmeet.entity.Meetup();
            m5.setTitle("The Art of Emotional Storytelling & Charisma Workshop");
            m5.setSlug("art-of-emotional-storytelling-charisma-workshop");
            m5.setCategoryCode("LEARN");
            m5.setSubcategory("Public Speaking & Connection");
            m5.setShortSummary("Hands-on interactive masterclass on articulating personal narrative, vulnerability, and presence.");
            m5.setDescription("Master the subtle craft of communicating with authenticity and magnetic warmth. Led by experienced theatre directors and executive coaches, this workshop breaks down physical presence, vocal modulation, and vulnerable storytelling techniques.");
            m5.setCoverImageUrl("https://images.unsplash.com/photo-1475721027785-f74eccf877e2?q=80&w=1200&auto=format&fit=crop");
            m5.setCity("Pune");
            m5.setVenueName("The Loft Cultural Hub");
            m5.setVenueAddress("Lane 5, Koregaon Park, Pune 411001");
            m5.setStartDateTime(now.plusDays(12).withHour(15).withMinute(0));
            m5.setEndDateTime(now.plusDays(12).withHour(18).withMinute(30));
            m5.setRegistrationDeadline(now.plusDays(11).withHour(22).withMinute(0));
            m5.setTotalCapacity(20);
            m5.setRemainingCapacity(20);
            m5.setStatus(com.letsmeet.entity.enums.MeetupStatus.PUBLISHED);
            m5.setPublishedAt(now);
            m5.setCreatedBy(admin);
            com.letsmeet.entity.Meetup saved5 = meetupRepository.save(m5);

            createTicketType(saved5, "Workshop Admission", "Includes workshop materials, workbook & tea service", new BigDecimal("899.00"), 20);

            log.info("Successfully seeded 5 initial official meetups across EXPLORE, CONNECT, GROW, BELONG, and LEARN!");
        }
    }

    private void seedCategories() {
        if (meetupCategoryRepository.count() == 0) {
            meetupCategoryRepository.save(new com.letsmeet.entity.MeetupCategory("EXPLORE", "City Explorer", "City tours, café hopping, food trails, photography walks, and weekend outdoor exploration.", "Compass", 1));
            meetupCategoryRepository.save(new com.letsmeet.entity.MeetupCategory("CONNECT", "Common Interests", "Books, fitness, music, photography, cinema, food tasting, and shared-interest hobby clubs.", "Heart", 2));
            meetupCategoryRepository.save(new com.letsmeet.entity.MeetupCategory("GROW", "Business & Networking", "Entrepreneur and founder networking, freelancer circles, business collaborations, and career growth.", "Briefcase", 3));
            meetupCategoryRepository.save(new com.letsmeet.entity.MeetupCategory("BELONG", "Social & Friendship", "New-to-city gatherings, weekend brunches, evening socials, and intentional small-group community connections.", "Users", 4));
            meetupCategoryRepository.save(new com.letsmeet.entity.MeetupCategory("LEARN", "Learning & Skills", "Public speaking, communication workshops, creative labs, career roundtables, and expert-led masterclasses.", "BookOpen", 5));
        }
    }

    private void createTicketType(com.letsmeet.entity.Meetup meetup, String name, String desc, BigDecimal price, int qty) {
        com.letsmeet.entity.MeetupTicketType t = new com.letsmeet.entity.MeetupTicketType();
        t.setMeetup(meetup);
        t.setName(name);
        t.setDescription(desc);
        t.setPrice(price);
        t.setCurrency("INR");
        t.setTotalQuantity(qty);
        t.setAvailableQuantity(qty);
        t.setPerUserLimit(5);
        t.setIsActive(true);
        meetupTicketTypeRepository.save(t);
    }
}
