package com.amoria.repository;

import com.amoria.entity.UserPhoto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserPhotoRepository extends JpaRepository<UserPhoto, Long> {
    List<UserPhoto> findByUserId(Long userId);
    List<UserPhoto> findByUserIdOrderByDisplayOrderAsc(Long userId);
    Optional<UserPhoto> findByUserIdAndIsPrimaryTrue(Long userId);
    void deleteByUserIdAndId(Long userId, Long id);

    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.data.jpa.repository.Query("UPDATE UserPhoto p SET p.isPrimary = false WHERE p.user.id = (SELECT prof.user.id FROM UserProfile prof WHERE prof.id = :profileId)")
    void unsetPrimaryForProfile(@org.springframework.data.repository.query.Param("profileId") Long profileId);

    @org.springframework.data.jpa.repository.Query("SELECT COUNT(p) FROM UserPhoto p WHERE p.user.id = (SELECT prof.user.id FROM UserProfile prof WHERE prof.id = :profileId)")
    int countByProfileId(@org.springframework.data.repository.query.Param("profileId") Long profileId);
}
