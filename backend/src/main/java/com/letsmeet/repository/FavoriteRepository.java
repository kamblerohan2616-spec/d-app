package com.letsmeet.repository;

import com.letsmeet.entity.Favorite;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface FavoriteRepository extends JpaRepository<Favorite, Long> {
    boolean existsByUserIdAndFavoritedUserId(Long userId, Long favoritedUserId);
    Optional<Favorite> findByUserIdAndFavoritedUserId(Long userId, Long favoritedUserId);
    Page<Favorite> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);
    void deleteByUserIdAndFavoritedUserId(Long userId, Long favoritedUserId);
    long countByUserId(Long userId);

    @Modifying
    @Query("DELETE FROM Favorite f WHERE f.userId = :userId OR f.favoritedUserId = :userId")
    void deleteByUserId(@Param("userId") Long userId);
}