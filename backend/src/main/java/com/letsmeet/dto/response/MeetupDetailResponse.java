package com.letsmeet.dto.response;

import com.letsmeet.entity.enums.MeetupStatus;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class MeetupDetailResponse {

    private Long id;
    private String slug;
    private String title;
    private String categoryCode;
    private String categoryName;
    private String subcategory;
    private String shortSummary;
    private String description;
    private String coverImageUrl;
    private String galleryImages;
    private String agenda;
    private String rules;
    private String city;
    private String venueName;
    private String venueAddress;
    private String mapLink;
    private String meetingInstructions;
    private LocalDateTime startDateTime;
    private LocalDateTime endDateTime;
    private String timezone;
    private LocalDateTime registrationDeadline;
    private Integer totalCapacity;
    private Integer remainingCapacity;
    private Integer minAge;
    private Integer maxAge;
    private String accessibilityInfo;
    private String contactInfo;
    private String cancellationPolicy;
    private MeetupStatus status;
    private LocalDateTime publishedAt;
    private boolean isSoldOut;
    private boolean isRegistrationClosed;
    private List<MeetupTicketTypeResponse> ticketTypes = new ArrayList<>();

    public MeetupDetailResponse() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getCategoryCode() { return categoryCode; }
    public void setCategoryCode(String categoryCode) { this.categoryCode = categoryCode; }

    public String getCategoryName() { return categoryName; }
    public void setCategoryName(String categoryName) { this.categoryName = categoryName; }

    public String getSubcategory() { return subcategory; }
    public void setSubcategory(String subcategory) { this.subcategory = subcategory; }

    public String getShortSummary() { return shortSummary; }
    public void setShortSummary(String shortSummary) { this.shortSummary = shortSummary; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getCoverImageUrl() { return coverImageUrl; }
    public void setCoverImageUrl(String coverImageUrl) { this.coverImageUrl = coverImageUrl; }

    public String getGalleryImages() { return galleryImages; }
    public void setGalleryImages(String galleryImages) { this.galleryImages = galleryImages; }

    public String getAgenda() { return agenda; }
    public void setAgenda(String agenda) { this.agenda = agenda; }

    public String getRules() { return rules; }
    public void setRules(String rules) { this.rules = rules; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getVenueName() { return venueName; }
    public void setVenueName(String venueName) { this.venueName = venueName; }

    public String getVenueAddress() { return venueAddress; }
    public void setVenueAddress(String venueAddress) { this.venueAddress = venueAddress; }

    public String getMapLink() { return mapLink; }
    public void setMapLink(String mapLink) { this.mapLink = mapLink; }

    public String getMeetingInstructions() { return meetingInstructions; }
    public void setMeetingInstructions(String meetingInstructions) { this.meetingInstructions = meetingInstructions; }

    public LocalDateTime getStartDateTime() { return startDateTime; }
    public void setStartDateTime(LocalDateTime startDateTime) { this.startDateTime = startDateTime; }

    public LocalDateTime getEndDateTime() { return endDateTime; }
    public void setEndDateTime(LocalDateTime endDateTime) { this.endDateTime = endDateTime; }

    public String getTimezone() { return timezone; }
    public void setTimezone(String timezone) { this.timezone = timezone; }

    public LocalDateTime getRegistrationDeadline() { return registrationDeadline; }
    public void setRegistrationDeadline(LocalDateTime registrationDeadline) { this.registrationDeadline = registrationDeadline; }

    public Integer getTotalCapacity() { return totalCapacity; }
    public void setTotalCapacity(Integer totalCapacity) { this.totalCapacity = totalCapacity; }

    public Integer getRemainingCapacity() { return remainingCapacity; }
    public void setRemainingCapacity(Integer remainingCapacity) { this.remainingCapacity = remainingCapacity; }

    public Integer getMinAge() { return minAge; }
    public void setMinAge(Integer minAge) { this.minAge = minAge; }

    public Integer getMaxAge() { return maxAge; }
    public void setMaxAge(Integer maxAge) { this.maxAge = maxAge; }

    public String getAccessibilityInfo() { return accessibilityInfo; }
    public void setAccessibilityInfo(String accessibilityInfo) { this.accessibilityInfo = accessibilityInfo; }

    public String getContactInfo() { return contactInfo; }
    public void setContactInfo(String contactInfo) { this.contactInfo = contactInfo; }

    public String getCancellationPolicy() { return cancellationPolicy; }
    public void setCancellationPolicy(String cancellationPolicy) { this.cancellationPolicy = cancellationPolicy; }

    public MeetupStatus getStatus() { return status; }
    public void setStatus(MeetupStatus status) { this.status = status; }

    public LocalDateTime getPublishedAt() { return publishedAt; }
    public void setPublishedAt(LocalDateTime publishedAt) { this.publishedAt = publishedAt; }

    public boolean isSoldOut() { return isSoldOut; }
    public void setSoldOut(boolean soldOut) { isSoldOut = soldOut; }

    public boolean isRegistrationClosed() { return isRegistrationClosed; }
    public void setRegistrationClosed(boolean registrationClosed) { isRegistrationClosed = registrationClosed; }

    public List<MeetupTicketTypeResponse> getTicketTypes() { return ticketTypes; }
    public void setTicketTypes(List<MeetupTicketTypeResponse> ticketTypes) { this.ticketTypes = ticketTypes; }
}
