package com.letsmeet.service;

import com.letsmeet.entity.NotificationPreference;
import com.letsmeet.repository.NotificationPreferenceRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NotificationPreferenceService {

    private final NotificationPreferenceRepository preferenceRepository;

    public NotificationPreferenceService(NotificationPreferenceRepository preferenceRepository) {
        this.preferenceRepository = preferenceRepository;
    }

    @Transactional(readOnly = true)
    public NotificationPreference getPreferences(Long userId) {
        return preferenceRepository.findByUserId(userId)
                .orElseGet(() -> new NotificationPreference(userId));
    }

    @Transactional
    public NotificationPreference updatePreferences(Long userId, NotificationPreference update) {
        NotificationPreference pref = preferenceRepository.findByUserId(userId)
                .orElseGet(() -> new NotificationPreference(userId));

        pref.setMatchNotifications(update.isMatchNotifications());
        pref.setMessageNotifications(update.isMessageNotifications());
        pref.setLikeNotifications(update.isLikeNotifications());
        pref.setVerificationNotifications(update.isVerificationNotifications());
        pref.setMarketingNotifications(update.isMarketingNotifications());

        return preferenceRepository.save(pref);
    }
}