package com.letsmeet.repository;

import com.letsmeet.entity.CompatibilityQuestionnaire;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CompatibilityQuestionnaireRepository extends JpaRepository<CompatibilityQuestionnaire, Long> {
    Optional<CompatibilityQuestionnaire> findByUserId(Long userId);
    boolean existsByUserId(Long userId);
    void deleteByUserId(Long userId);
}