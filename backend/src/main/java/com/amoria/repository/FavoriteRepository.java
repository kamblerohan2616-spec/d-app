package com.amoria.repository;

import com.amoria.entity.Favorite;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface FavoriteRepository extends JpaRepository<Favorite, Long> {
    boolean existsByUserIdAndFavoritedUserId(Long userId, Long favoritedUserId);
    Optional<Favorite> findByUserIdAndFavoritedUserId(Long userId, Long favoritedUserId);
    Page<Favorite> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);
    void deleteByUserIdAndFavoritedUserId(Long userId, Long favoritedUserId);
    long countByUserId(Long userId);
}