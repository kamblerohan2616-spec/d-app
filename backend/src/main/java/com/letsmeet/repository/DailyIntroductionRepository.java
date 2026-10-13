package com.letsmeet.repository;

import com.letsmeet.entity.DailyIntroduction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface DailyIntroductionRepository extends JpaRepository<DailyIntroduction, Long> {

    List<DailyIntroduction> findByUserIdAndRecommendationDateOrderByRankOrderAsc(Long userId, LocalDate recommendationDate);

    boolean existsByUserIdAndRecommendationDate(Long userId, LocalDate recommendationDate);

    @Modifying
    @Query("DELETE FROM DailyIntroduction d WHERE d.userId = :userId OR d.candidateUserId = :userId")
    void deleteByUserId(@Param("userId") Long userId);
}