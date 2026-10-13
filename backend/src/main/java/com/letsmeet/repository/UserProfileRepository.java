package com.letsmeet.repository;

import com.letsmeet.entity.UserProfile;
import com.letsmeet.entity.enums.Gender;
import com.letsmeet.entity.enums.RelationshipIntention;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserProfileRepository extends JpaRepository<UserProfile, Long> {
    Optional<UserProfile> findByUserId(Long userId);

    @Query("SELECT p FROM UserProfile p " +
           "JOIN p.user u " +
           "WHERE u.id != :currentUserId " +
           "AND u.status = 'ACTIVE' " +
           "AND u.isDeleted = false " +
           "AND u.isIncognito = false " +
           "AND u.id NOT IN :excludedUserIds " +
           "AND (:gender IS NULL OR p.gender = :gender) " +
           "AND (:minDob IS NULL OR p.dateOfBirth <= :minDob) " +
           "AND (:maxDob IS NULL OR p.dateOfBirth >= :maxDob) " +
           "AND (:intention IS NULL OR p.relationshipIntention = :intention) " +
           "AND (:verifiedOnly = false OR u.identityVerified = true)")
    Page<UserProfile> findDiscoveryCandidates(
        @Param("currentUserId") Long currentUserId,
        @Param("excludedUserIds") List<Long> excludedUserIds,
        @Param("gender") Gender gender,
        @Param("minDob") LocalDate minDob,
        @Param("maxDob") LocalDate maxDob,
        @Param("intention") RelationshipIntention intention,
        @Param("verifiedOnly") Boolean verifiedOnly,
        Pageable pageable
    );
}
