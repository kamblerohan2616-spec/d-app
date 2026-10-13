package com.letsmeet.dto.response;

public class AdminDashboardResponse {
    private long totalUsers;
    private long activeUsers;
    private long verifiedUsers;
    private long pendingVerifications;
    private long totalMatches;
    private long totalMessages;
    private long pendingReports;
    private long totalSubscriptions;
    private double estimatedRevenue;

    public AdminDashboardResponse() {}

    public AdminDashboardResponse(long totalUsers, long activeUsers, long verifiedUsers,
                                  long pendingVerifications, long totalMatches, long totalMessages,
                                  long pendingReports, long totalSubscriptions, double estimatedRevenue) {
        this.totalUsers = totalUsers;
        this.activeUsers = activeUsers;
        this.verifiedUsers = verifiedUsers;
        this.pendingVerifications = pendingVerifications;
        this.totalMatches = totalMatches;
        this.totalMessages = totalMessages;
        this.pendingReports = pendingReports;
        this.totalSubscriptions = totalSubscriptions;
        this.estimatedRevenue = estimatedRevenue;
    }

    public long getTotalUsers() { return totalUsers; }
    public void setTotalUsers(long totalUsers) { this.totalUsers = totalUsers; }

    public long getActiveUsers() { return activeUsers; }
    public void setActiveUsers(long activeUsers) { this.activeUsers = activeUsers; }

    public long getVerifiedUsers() { return verifiedUsers; }
    public void setVerifiedUsers(long verifiedUsers) { this.verifiedUsers = verifiedUsers; }

    public long getPendingVerifications() { return pendingVerifications; }
    public void setPendingVerifications(long pendingVerifications) { this.pendingVerifications = pendingVerifications; }

    public long getTotalMatches() { return totalMatches; }
    public void setTotalMatches(long totalMatches) { this.totalMatches = totalMatches; }

    public long getTotalMessages() { return totalMessages; }
    public void setTotalMessages(long totalMessages) { this.totalMessages = totalMessages; }

    public long getPendingReports() { return pendingReports; }
    public void setPendingReports(long pendingReports) { this.pendingReports = pendingReports; }

    public long getTotalSubscriptions() { return totalSubscriptions; }
    public void setTotalSubscriptions(long totalSubscriptions) { this.totalSubscriptions = totalSubscriptions; }

    public double getEstimatedRevenue() { return estimatedRevenue; }
    public void setEstimatedRevenue(double estimatedRevenue) { this.estimatedRevenue = estimatedRevenue; }
}
