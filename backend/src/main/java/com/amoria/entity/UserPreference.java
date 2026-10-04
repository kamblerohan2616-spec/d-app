package com.amoria.entity;

import com.amoria.entity.enums.Gender;
import com.amoria.entity.enums.RelationshipIntention;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_preferences")
public class UserPreference {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "min_age")
    private Integer minAge = 21;

    @Column(name = "max_age")
    private Integer maxAge = 50;

    @Column(name = "max_distance_km")
    private Integer maxDistanceKm = 50;

    @Enumerated(EnumType.STRING)
    @Column(name = "preferred_gender", length = 30)
    private Gender preferredGender;

    @Enumerated(EnumType.STRING)
    @Column(name = "relationship_intention", length = 50)
    private RelationshipIntention relationshipIntention;

    @Column(name = "preferred_intentions", columnDefinition = "TEXT")
    private String preferredIntentions;

    @Column(name = "preferred_values", columnDefinition = "TEXT")
    private String preferredValues;

    @Column(name = "preferred_family_plans", length = 100)
    private String preferredFamilyPlans;

    @Column(name = "dealbreakers", columnDefinition = "TEXT")
    private String dealbreakers;

    @Column(name = "verified_only")
    private Boolean verifiedOnly = true;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public UserPreference() {}

    public UserPreference(User user) {
        this.user = user;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public Integer getMinAge() { return minAge; }
    public void setMinAge(Integer minAge) { this.minAge = minAge; }
    public Integer getPreferredMinAge() { return minAge != null ? minAge : 18; }
    public void setPreferredMinAge(Integer minAge) { this.minAge = minAge; }

    public Integer getMaxAge() { return maxAge; }
    public void setMaxAge(Integer maxAge) { this.maxAge = maxAge; }
    public Integer getPreferredMaxAge() { return maxAge != null ? maxAge : 99; }
    public void setPreferredMaxAge(Integer maxAge) { this.maxAge = maxAge; }

    public Integer getMaxDistanceKm() { return maxDistanceKm; }
    public void setMaxDistanceKm(Integer maxDistanceKm) { this.maxDistanceKm = maxDistanceKm; }

    public Gender getPreferredGender() { return preferredGender; }
    public void setPreferredGender(Gender preferredGender) { this.preferredGender = preferredGender; }

    public RelationshipIntention getRelationshipIntention() { return relationshipIntention; }
    public void setRelationshipIntention(RelationshipIntention relationshipIntention) { this.relationshipIntention = relationshipIntention; }

    public String getPreferredIntentions() { return preferredIntentions; }
    public void setPreferredIntentions(String preferredIntentions) { this.preferredIntentions = preferredIntentions; }

    public String getPreferredValues() { return preferredValues; }
    public void setPreferredValues(String preferredValues) { this.preferredValues = preferredValues; }

    public String getPreferredFamilyPlans() { return preferredFamilyPlans; }
    public void setPreferredFamilyPlans(String preferredFamilyPlans) { this.preferredFamilyPlans = preferredFamilyPlans; }

    public String getDealbreakers() { return dealbreakers; }
    public void setDealbreakers(String dealbreakers) { this.dealbreakers = dealbreakers; }

    public Boolean getVerifiedOnly() { return verifiedOnly; }
    public void setVerifiedOnly(Boolean verifiedOnly) { this.verifiedOnly = verifiedOnly; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
