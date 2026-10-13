package com.letsmeet.repository;

import com.letsmeet.entity.ProfileBoost;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Repository
public interface ProfileBoostRepository extends JpaRepository<ProfileBoost, Long> {

    @Query("SELECT b FROM ProfileBoost b WHERE b.user.id = :userId AND b.active = true AND b.endTime > :now ORDER BY b.endTime DESC")
    List<ProfileBoost> findActiveBoostsByUserId(@Param("userId") Long userId, @Param("now") Instant now);

    @Query("SELECT COUNT(b) > 0 FROM ProfileBoost b WHERE b.user.id = :userId AND b.active = true AND b.endTime > :now")
    boolean hasActiveBoost(@Param("userId") Long userId, @Param("now") Instant now);

    @Query("SELECT COUNT(b) FROM ProfileBoost b WHERE b.active = true AND b.endTime > :now")
    long countActiveBoosts(@Param("now") Instant now);
}
