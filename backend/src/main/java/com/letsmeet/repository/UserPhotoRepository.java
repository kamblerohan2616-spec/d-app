package com.letsmeet.repository;

import com.letsmeet.entity.UserPhoto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserPhotoRepository extends JpaRepository<UserPhoto, Long> {
    List<UserPhoto> findByUserId(Long userId);
    List<UserPhoto> findByUserIdOrderByDisplayOrderAsc(Long userId);
    List<UserPhoto> findByUserIdIn(List<Long> userIds);
    Optional<UserPhoto> findByUserIdAndIsPrimaryTrue(Long userId);
    void deleteByUserIdAndId(Long userId, Long id);

    @Query("SELECT p FROM UserPhoto p WHERE p.photoUrl LIKE %:fileName%")
    Optional<UserPhoto> findByFileName(@Param("fileName") String fileName);

    @Modifying
    @Query("UPDATE UserPhoto p SET p.isPrimary = false WHERE p.user.id = (SELECT prof.user.id FROM UserProfile prof WHERE prof.id = :profileId)")
    void unsetPrimaryForProfile(@Param("profileId") Long profileId);

    @Query("SELECT COUNT(p) FROM UserPhoto p WHERE p.user.id = (SELECT prof.user.id FROM UserProfile prof WHERE prof.id = :profileId)")
    int countByProfileId(@Param("profileId") Long profileId);
}
