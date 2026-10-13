package com.letsmeet.dto.response;

import java.math.BigDecimal;

public class MeetupOverviewResponse {

    private long totalMeetups;
    private long upcomingMeetups;
    private long completedMeetups;
    private long totalTicketsSold;
    private BigDecimal totalConfirmedRevenue;
    private BigDecimal totalRefundedAmount;
    private long totalCheckIns;

    public MeetupOverviewResponse() {}

    public MeetupOverviewResponse(long totalMeetups, long upcomingMeetups, long completedMeetups, long totalTicketsSold, BigDecimal totalConfirmedRevenue, BigDecimal totalRefundedAmount, long totalCheckIns) {
        this.totalMeetups = totalMeetups;
        this.upcomingMeetups = upcomingMeetups;
        this.completedMeetups = completedMeetups;
        this.totalTicketsSold = totalTicketsSold;
        this.totalConfirmedRevenue = totalConfirmedRevenue != null ? totalConfirmedRevenue : BigDecimal.ZERO;
        this.totalRefundedAmount = totalRefundedAmount != null ? totalRefundedAmount : BigDecimal.ZERO;
        this.totalCheckIns = totalCheckIns;
    }

    public long getTotalMeetups() { return totalMeetups; }
    public void setTotalMeetups(long totalMeetups) { this.totalMeetups = totalMeetups; }

    public long getUpcomingMeetups() { return upcomingMeetups; }
    public void setUpcomingMeetups(long upcomingMeetups) { this.upcomingMeetups = upcomingMeetups; }

    public long getCompletedMeetups() { return completedMeetups; }
    public void setCompletedMeetups(long completedMeetups) { this.completedMeetups = completedMeetups; }

    public long getTotalTicketsSold() { return totalTicketsSold; }
    public void setTotalTicketsSold(long totalTicketsSold) { this.totalTicketsSold = totalTicketsSold; }

    public BigDecimal getTotalConfirmedRevenue() { return totalConfirmedRevenue; }
    public void setTotalConfirmedRevenue(BigDecimal totalConfirmedRevenue) { this.totalConfirmedRevenue = totalConfirmedRevenue; }

    public BigDecimal getTotalRefundedAmount() { return totalRefundedAmount; }
    public void setTotalRefundedAmount(BigDecimal totalRefundedAmount) { this.totalRefundedAmount = totalRefundedAmount; }

    public long getTotalCheckIns() { return totalCheckIns; }
    public void setTotalCheckIns(long totalCheckIns) { this.totalCheckIns = totalCheckIns; }
}
