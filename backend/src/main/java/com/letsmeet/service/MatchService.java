package com.letsmeet.service;

import com.letsmeet.dto.response.MatchResponse;
import com.letsmeet.entity.Match;
import com.letsmeet.entity.Message;
import com.letsmeet.entity.User;
import com.letsmeet.entity.UserProfile;
import com.letsmeet.exception.ForbiddenException;
import com.letsmeet.exception.ResourceNotFoundException;
import com.letsmeet.repository.MatchRepository;
import com.letsmeet.repository.MessageRepository;
import com.letsmeet.repository.UserProfileRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import com.letsmeet.entity.UserPhoto;
import com.letsmeet.repository.UserPhotoRepository;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class MatchService {

    private final MatchRepository matchRepository;
    private final UserProfileRepository profileRepository;
    private final UserPhotoRepository photoRepository;
    private final MessageRepository messageRepository;

    public MatchService(MatchRepository matchRepository,
                        UserProfileRepository profileRepository,
                        UserPhotoRepository photoRepository,
                        MessageRepository messageRepository) {
        this.matchRepository = matchRepository;
        this.profileRepository = profileRepository;
        this.photoRepository = photoRepository;
        this.messageRepository = messageRepository;
    }

    @Transactional(readOnly = true)
    public List<MatchResponse> getUserMatches(Long userId) {
        List<Match> matches = matchRepository.findAllActiveMatchesForUser(userId);
        List<MatchResponse> responses = new ArrayList<>();

        for (Match match : matches) {
            responses.add(mapToMatchResponse(match, userId));
        }

        return responses;
    }

    @Transactional(readOnly = true)
    public MatchResponse getMatchById(Long userId, Long matchId) {
        Match match = matchRepository.findById(matchId)
                .orElseThrow(() -> new ResourceNotFoundException("Match not found"));

        if (!match.getUser1().getId().equals(userId) && !match.getUser2().getId().equals(userId)) {
            throw new ForbiddenException("You are not authorized to access this match.");
        }

        return mapToMatchResponse(match, userId);
    }

    private MatchResponse mapToMatchResponse(Match match, Long currentUserId) {
        User otherUser = match.getUser1().getId().equals(currentUserId) ? match.getUser2() : match.getUser1();
        UserProfile otherProfile = profileRepository.findByUserId(otherUser.getId()).orElse(null);

        MatchResponse res = new MatchResponse();
        res.setMatchId(match.getId());
        res.setUserId(otherUser.getId());
        res.setName(otherUser.getFullName());
        List<UserPhoto> candPhotos = photoRepository.findByUserIdOrderByDisplayOrderAsc(otherUser.getId());
        String photoUrl = candPhotos.stream()
                .filter(p -> Boolean.TRUE.equals(p.getIsPrimary()) && !p.isPrivate() && p.isApproved())
                .map(UserPhoto::getPhotoUrl)
                .findFirst()
                .orElseGet(() -> candPhotos.stream()
                        .filter(p -> !p.isPrivate() && p.isApproved())
                        .map(UserPhoto::getPhotoUrl)
                        .findFirst()
                        .orElse(otherProfile != null ? otherProfile.getPrimaryPhotoUrl() : null));
        res.setPhotoUrl(photoUrl);
        res.setProfession(otherProfile != null ? otherProfile.getOccupation() : null);
        res.setAge(otherProfile != null && otherProfile.getAge() > 0 ? otherProfile.getAge() : 0);
        res.setVerified(otherUser.isVerified());
        res.setCompatibilityScore(match.getCompatibilityScore());
        Integer matchScore = match.getCompatibilityScore();
        res.setCompatibilityTier(matchScore == null ? "Compatibility Unavailable" :
                                matchScore >= 90 ? "Exceptional Alignment" :
                                matchScore >= 80 ? "Strong Affinity" : "Compatible Foundation");
        res.setMatchedAt(match.getCreatedAt() != null ? match.getCreatedAt().toString() : null);

        // Fetch last message
        List<Message> latestMessages = messageRepository.findMessagesByMatchId(match.getId(), PageRequest.of(0, 1));
        if (!latestMessages.isEmpty()) {
            Message lastMsg = latestMessages.get(0);
            res.setLastMessage(lastMsg.getContent());
            res.setLastMessageTime(lastMsg.getCreatedAt().toString());
        }

        // Unread messages sent by other user to current user
        long unread = messageRepository.countUnreadMessages(match.getId(), otherUser.getId());
        res.setUnreadCount(unread);

        return res;
    }
}
