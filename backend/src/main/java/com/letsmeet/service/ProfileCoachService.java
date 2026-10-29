package com.letsmeet.service;

import com.letsmeet.dto.response.ProfileCoachResponse;
import com.letsmeet.entity.*;
import com.letsmeet.exception.ResourceNotFoundException;
import com.letsmeet.repository.CompatibilityQuestionnaireRepository;
import com.letsmeet.repository.UserPhotoRepository;
import com.letsmeet.repository.UserProfileRepository;
import com.letsmeet.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class ProfileCoachService {

    private final UserRepository userRepository;
    private final UserProfileRepository profileRepository;
    private final UserPhotoRepository photoRepository;
    private final CompatibilityQuestionnaireRepository questionnaireRepository;

    public ProfileCoachService(UserRepository userRepository,
                               UserProfileRepository profileRepository,
                               UserPhotoRepository photoRepository,
                               CompatibilityQuestionnaireRepository questionnaireRepository) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.photoRepository = photoRepository;
        this.questionnaireRepository = questionnaireRepository;
    }

    @Transactional(readOnly = true)
    public ProfileCoachResponse evaluateProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found"));

        UserProfile profile = profileRepository.findByUserId(userId).orElse(null);
        List<UserPhoto> photos = photoRepository.findByUserId(userId);
        boolean hasQuestionnaire = questionnaireRepository.existsByUserId(userId);

        Map<String, Integer> sections = new LinkedHashMap<>();
        List<String> recommendations = new ArrayList<>();
        List<String> strengths = new ArrayList<>();

        // 1. Basic Info (20 pts)
        int basicScore = 0;
        if (user.getFullName() != null && !user.getFullName().isBlank()) basicScore += 25;
        if (profile != null && profile.getDateOfBirth() != null) basicScore += 25;
        if (profile != null && profile.getGender() != null) basicScore += 25;
        if (profile != null && profile.getCity() != null && !profile.getCity().isBlank()) basicScore += 25;
        sections.put("basicInfo", basicScore);
        if (basicScore == 100) strengths.add("Essential background details are complete.");
        else recommendations.add("Complete your date of birth, gender, and current city for accurate matchmaking.");

        // 2. Bio & Intent (20 pts)
        int bioScore = 0;
        if (profile != null && profile.getBio() != null && profile.getBio().trim().length() >= 50) {
            bioScore += 50;
            strengths.add("Your personal intro is expressive and insightful.");
        } else if (profile != null && profile.getBio() != null && !profile.getBio().isBlank()) {
            bioScore += 25;
            recommendations.add("Elaborate on your bio (aim for at least 50 words) to share your passions and community vision.");
        } else {
            recommendations.add("Write a personal intro to introduce yourself authentically to the community.");
        }
        if (profile != null && profile.getRelationshipIntention() != null) {
            bioScore += 30;
            strengths.add("Clear community & networking focus declared.");
        } else {
            recommendations.add("Specify your community focus (e.g. Business Networking, Meetups, Mentorship).");
        }
        if (profile != null && profile.getOccupation() != null && !profile.getOccupation().isBlank()) {
            bioScore += 20;
            strengths.add("Profession and background added.");
        } else {
            recommendations.add("Add your occupation or professional focus for better member connections.");
        }
        sections.put("bioAndIntent", Math.min(100, bioScore));

        // 3. Values & Lifestyle (20 pts)
        int valuesScore = 0;
        if (profile != null && profile.getCoreValues() != null && !profile.getCoreValues().isBlank()) {
            valuesScore += 40;
            strengths.add("Core principles defined for community alignment.");
        } else {
            recommendations.add("Select or describe your principles (e.g., Integrity, Collaboration, Lifelong Growth).");
        }
        if (profile != null && profile.getLifestyle() != null && !profile.getLifestyle().isBlank()) {
            valuesScore += 30;
        } else {
            recommendations.add("Specify your schedule and collaboration preferences.");
        }
        if (profile != null && profile.getInterests() != null && !profile.getInterests().isBlank()) {
            valuesScore += 30;
            strengths.add("Community interests & activities specified.");
        }
        sections.put("valuesAndLifestyle", Math.min(100, valuesScore));

        // 4. Passions & Interests (15 pts)
        int interestsScore = 0;
        if (profile != null && profile.getInterests() != null) {
            String[] split = profile.getInterests().split(",");
            if (split.length >= 3) {
                interestsScore = 100;
                strengths.add("Diverse range of interests added.");
            } else if (split.length > 0) {
                interestsScore = 50;
                recommendations.add("Add at least 3-5 interests to discover shared conversation topics.");
            }
        } else {
            recommendations.add("Add your favorite hobbies and intellectual passions.");
        }
        sections.put("passionsAndInterests", interestsScore);

        // 5. Photos & Visuals (15 pts)
        int photoScore = 0;
        long approvedCount = photos.stream().filter(UserPhoto::isApproved).count();
        if (approvedCount >= 3) {
            photoScore = 100;
            strengths.add("Profile has a great variety of photos.");
        } else if (approvedCount >= 1) {
            photoScore = 60;
            recommendations.add("Upload 2 more recent, well-lit photos to make your profile stand out.");
        } else {
            recommendations.add("Upload a clear, welcoming portrait photo to complete your profile.");
        }
        sections.put("photos", photoScore);

        // 6. Trust & Safety (10 pts)
        int trustScore = 0;
        if (Boolean.TRUE.equals(user.getEmailVerified())) trustScore += 30;
        if (Boolean.TRUE.equals(user.getPhoneVerified())) trustScore += 30;
        if (user.isVerified()) {
            trustScore += 40;
            strengths.add("Profile is verified with our safety team.");
        } else {
            recommendations.add("Submit identity details for Trust & Safety review to earn your Verified Member status.");
        }
        sections.put("trustAndSafety", trustScore);

        if (!hasQuestionnaire) {
            recommendations.add("Complete the 5-Pillar Compatibility Questionnaire to unlock highest accuracy recommendations.");
        } else {
            strengths.add("5-Pillar Compatibility Questionnaire completed.");
        }

        // Calculate overall weighted score
        int overall = (int) Math.round(
                (basicScore * 0.20) +
                (Math.min(100, bioScore) * 0.20) +
                (Math.min(100, valuesScore) * 0.20) +
                (interestsScore * 0.15) +
                (photoScore * 0.15) +
                (trustScore * 0.10)
        );

        return new ProfileCoachResponse(Math.min(100, overall), sections, recommendations, strengths);
    }
}
