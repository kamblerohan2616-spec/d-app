package com.letsmeet.dto.request;

import com.letsmeet.entity.enums.*;
import java.time.LocalDate;
import java.util.List;

public class UpdateProfileRequest {
    private String fullName;
    private String firstName;
    private String lastName;
    private LocalDate dateOfBirth;
    private Gender gender;
    private String city;
    private String state;
    private String country;
    private String profession;
    private String occupation;
    private String company;
    private String educationLevel;
    private String education;
    private String university;
    private Integer heightCm;
    private RelationshipIntention relationshipIntention;
    private String aboutMe;
    private String bio;
    private String bioHeadline;
    private String coreValues;
    private String lifestyle;
    private String interests;
    private String primaryPhotoUrl;
    private String lifestyleSmoking;
    private String lifestyleDrinking;
    private String lifestyleExercise;
    private String familyPlans;
    private List<String> interestNames;
    private Boolean isIncognito;
    private Boolean photoShieldEnabled;

    // Second-Chance / Remarriage Profile Fields
    private MaritalStatus maritalStatus;
    private ChildrenStatus childrenStatus;
    private Integer childrenCount;
    private ChildrenLivingArrangement childrenLivingArrangement;
    private String custodyArrangement;
    private String coparentingStatus;
    private FutureChildrenPreference futureChildrenPreference;
    private RemarriageTimeline remarriageTimeline;
    private String blendedFamilyReadiness;
    private String familyAcceptance;
    private String previousRelationshipBoundaries;
    private String nonNegotiables;
    private String religion;
    private String community;
    private String motherTongue;
    private SectionPrivacy familyChildrenPrivacy;
    private SectionPrivacy remarriagePrivacy;

    public UpdateProfileRequest() {}

    public String getFullName() {
        if (fullName != null) return fullName;
        return ((firstName != null ? firstName : "") + " " + (lastName != null ? lastName : "")).trim();
    }
    public void setFullName(String fullName) {
        this.fullName = fullName;
        if (fullName != null) {
            String[] parts = fullName.trim().split("\\s+", 2);
            this.firstName = parts[0];
            this.lastName = parts.length > 1 ? parts[1] : "";
        }
    }

    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }

    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }

    public LocalDate getDateOfBirth() { return dateOfBirth; }
    public void setDateOfBirth(LocalDate dateOfBirth) { this.dateOfBirth = dateOfBirth; }

    public Gender getGender() { return gender; }
    public void setGender(Gender gender) { this.gender = gender; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getState() { return state; }
    public void setState(String state) { this.state = state; }

    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }

    public String getProfession() { return profession != null ? profession : occupation; }
    public void setProfession(String profession) { this.profession = profession; this.occupation = profession; }

    public String getOccupation() { return occupation != null ? occupation : profession; }
    public void setOccupation(String occupation) { this.occupation = occupation; this.profession = occupation; }

    public String getCompany() { return company; }
    public void setCompany(String company) { this.company = company; }

    public String getEducationLevel() { return educationLevel != null ? educationLevel : education; }
    public void setEducationLevel(String educationLevel) { this.educationLevel = educationLevel; this.education = educationLevel; }

    public String getEducation() { return education != null ? education : educationLevel; }
    public void setEducation(String education) { this.education = education; this.educationLevel = education; }

    public String getUniversity() { return university; }
    public void setUniversity(String university) { this.university = university; }

    public Integer getHeightCm() { return heightCm; }
    public void setHeightCm(Integer heightCm) { this.heightCm = heightCm; }

    public RelationshipIntention getRelationshipIntention() { return relationshipIntention; }
    public void setRelationshipIntention(RelationshipIntention relationshipIntention) { this.relationshipIntention = relationshipIntention; }

    public String getAboutMe() { return aboutMe != null ? aboutMe : bio; }
    public void setAboutMe(String aboutMe) { this.aboutMe = aboutMe; this.bio = aboutMe; }

    public String getBio() { return bio != null ? bio : aboutMe; }
    public void setBio(String bio) { this.bio = bio; this.aboutMe = bio; }

    public String getBioHeadline() { return bioHeadline; }
    public void setBioHeadline(String bioHeadline) { this.bioHeadline = bioHeadline; }

    public String getCoreValues() { return coreValues; }
    public void setCoreValues(String coreValues) { this.coreValues = coreValues; }

    public String getLifestyle() { return lifestyle; }
    public void setLifestyle(String lifestyle) { this.lifestyle = lifestyle; }

    public String getInterests() { return interests; }
    public void setInterests(String interests) { this.interests = interests; }

    public String getPrimaryPhotoUrl() { return primaryPhotoUrl; }
    public void setPrimaryPhotoUrl(String primaryPhotoUrl) { this.primaryPhotoUrl = primaryPhotoUrl; }

    public String getLifestyleSmoking() { return lifestyleSmoking; }
    public void setLifestyleSmoking(String lifestyleSmoking) { this.lifestyleSmoking = lifestyleSmoking; }

    public String getLifestyleDrinking() { return lifestyleDrinking; }
    public void setLifestyleDrinking(String lifestyleDrinking) { this.lifestyleDrinking = lifestyleDrinking; }

    public String getLifestyleExercise() { return lifestyleExercise; }
    public void setLifestyleExercise(String lifestyleExercise) { this.lifestyleExercise = lifestyleExercise; }

    public String getFamilyPlans() { return familyPlans; }
    public void setFamilyPlans(String familyPlans) { this.familyPlans = familyPlans; }

    public List<String> getInterestNames() { return interestNames; }
    public void setInterestNames(List<String> interestNames) { this.interestNames = interestNames; }

    public Boolean getIsIncognito() { return isIncognito; }
    public void setIsIncognito(Boolean isIncognito) { this.isIncognito = isIncognito; }

    public Boolean getPhotoShieldEnabled() { return photoShieldEnabled; }
    public void setPhotoShieldEnabled(Boolean photoShieldEnabled) { this.photoShieldEnabled = photoShieldEnabled; }

    public Boolean getShieldPrivatePhotos() { return photoShieldEnabled; }
    public void setShieldPrivatePhotos(Boolean shieldPrivatePhotos) { this.photoShieldEnabled = shieldPrivatePhotos; }

    // Second-Chance Getters & Setters
    public MaritalStatus getMaritalStatus() { return maritalStatus; }
    public void setMaritalStatus(MaritalStatus s) { this.maritalStatus = s; }
    public ChildrenStatus getChildrenStatus() { return childrenStatus; }
    public void setChildrenStatus(ChildrenStatus s) { this.childrenStatus = s; }
    public Integer getChildrenCount() { return childrenCount; }
    public void setChildrenCount(Integer c) { this.childrenCount = c; }
    public ChildrenLivingArrangement getChildrenLivingArrangement() { return childrenLivingArrangement; }
    public void setChildrenLivingArrangement(ChildrenLivingArrangement s) { this.childrenLivingArrangement = s; }
    public String getCustodyArrangement() { return custodyArrangement; }
    public void setCustodyArrangement(String s) { this.custodyArrangement = s; }
    public String getCoparentingStatus() { return coparentingStatus; }
    public void setCoparentingStatus(String s) { this.coparentingStatus = s; }
    public FutureChildrenPreference getFutureChildrenPreference() { return futureChildrenPreference; }
    public void setFutureChildrenPreference(FutureChildrenPreference s) { this.futureChildrenPreference = s; }
    public RemarriageTimeline getRemarriageTimeline() { return remarriageTimeline; }
    public void setRemarriageTimeline(RemarriageTimeline s) { this.remarriageTimeline = s; }
    public String getBlendedFamilyReadiness() { return blendedFamilyReadiness; }
    public void setBlendedFamilyReadiness(String s) { this.blendedFamilyReadiness = s; }
    public String getFamilyAcceptance() { return familyAcceptance; }
    public void setFamilyAcceptance(String s) { this.familyAcceptance = s; }
    public String getPreviousRelationshipBoundaries() { return previousRelationshipBoundaries; }
    public void setPreviousRelationshipBoundaries(String s) { this.previousRelationshipBoundaries = s; }
    public String getNonNegotiables() { return nonNegotiables; }
    public void setNonNegotiables(String s) { this.nonNegotiables = s; }
    public String getReligion() { return religion; }
    public void setReligion(String s) { this.religion = s; }
    public String getCommunity() { return community; }
    public void setCommunity(String s) { this.community = s; }
    public String getMotherTongue() { return motherTongue; }
    public void setMotherTongue(String s) { this.motherTongue = s; }
    public SectionPrivacy getFamilyChildrenPrivacy() { return familyChildrenPrivacy; }
    public void setFamilyChildrenPrivacy(SectionPrivacy s) { this.familyChildrenPrivacy = s; }
    public SectionPrivacy getRemarriagePrivacy() { return remarriagePrivacy; }
    public void setRemarriagePrivacy(SectionPrivacy s) { this.remarriagePrivacy = s; }
    public SectionPrivacy getSecondChancePrivacy() { return remarriagePrivacy; }
    public void setSecondChancePrivacy(SectionPrivacy s) { this.remarriagePrivacy = s; }
}
