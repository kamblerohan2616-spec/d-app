package com.letsmeet.repository;

import com.letsmeet.entity.MeetupCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MeetupCategoryRepository extends JpaRepository<MeetupCategory, Long> {
    Optional<MeetupCategory> findByCode(String code);
    List<MeetupCategory> findByIsActiveTrueOrderByDisplayOrderAsc();
    boolean existsByCode(String code);
}
