package com.letsmeet.dto.response;

public class ConnectionUsageResponse {
    private int freeLimit = 5;
    private int used;
    private int remaining;
    private MembershipInfo membership;

    public ConnectionUsageResponse() {}

    public ConnectionUsageResponse(int freeLimit, int used, int remaining, MembershipInfo membership) {
        this.freeLimit = freeLimit;
        this.used = used;
        this.remaining = remaining;
        this.membership = membership;
    }

    public static class MembershipInfo {
        private String plan = "FREE";
        private String status = "ACTIVE";
        private boolean isPremium = false;

        public MembershipInfo() {}

        public MembershipInfo(String plan, String status, boolean isPremium) {
            this.plan = plan;
            this.status = status;
            this.isPremium = isPremium;
        }

        public String getPlan() { return plan; }
        public void setPlan(String plan) { this.plan = plan; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public boolean isPremium() { return isPremium; }
        public void setPremium(boolean premium) { isPremium = premium; }
    }

    public int getFreeLimit() { return freeLimit; }
    public void setFreeLimit(int freeLimit) { this.freeLimit = freeLimit; }
    public int getUsed() { return used; }
    public void setUsed(int used) { this.used = used; }
    public int getRemaining() { return remaining; }
    public void setRemaining(int remaining) { this.remaining = remaining; }
    public MembershipInfo getMembership() { return membership; }
    public void setMembership(MembershipInfo membership) { this.membership = membership; }
}
