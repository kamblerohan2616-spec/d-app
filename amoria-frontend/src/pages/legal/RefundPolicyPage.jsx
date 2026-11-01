import React from 'react';
import { NavLink } from 'react-router-dom';
import LegalLayout from './LegalLayout';
import { CreditCard, RefreshCw, AlertCircle, CheckCircle2, ShieldCheck, Clock, HelpCircle } from 'lucide-react';

export const RefundPolicyPage = () => {
  return (
    <LegalLayout
      title="Payment, Membership & Refund Policy"
      subtitle="Clear, transparent terms governing payments, membership subscriptions, profile boosts, event tickets, duplicate debits, and refund processing on Let's Meet."
      badgeText="Commercial Terms"
      effectiveDate="October 2026"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        {/* Core Principles Banner */}
        <div style={{
          padding: '18px 20px',
          borderRadius: 'var(--radius-lg, 12px)',
          backgroundColor: 'var(--color-primary-soft, #FDF2F4)',
          border: '1.5px solid var(--color-primary-border, rgba(184, 50, 79, 0.25))',
          display: 'flex',
          gap: '14px',
          alignItems: 'flex-start',
        }}>
          <CreditCard size={24} style={{ color: 'var(--color-primary, #B8324F)', flexShrink: 0, marginTop: '2px' }} />
          <div style={{ fontSize: '14px', color: 'var(--color-text-primary, #1C2024)', lineHeight: 1.6 }}>
            <strong>Transparent Commercial Framework:</strong> Under the Consumer Protection (E-Commerce) Rules, 2020, Let's Meet maintains complete pricing transparency. Total payable fees, included membership benefits, duration, and applicable Goods and Services Tax (GST) are disclosed before checkout. All electronic payments are processed securely via RBI-authorized payment partners (PhonePe & UPI).
          </div>
        </div>

        {/* Section 1 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            1. Paid Features & Pricing Structure
          </h2>
          <p>
            Let's Meet offers the following community services and event passes with transparent, uniform pricing:
          </p>
          <div style={{ marginTop: '14px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
            <div style={{ padding: '16px', borderRadius: 'var(--radius-md, 8px)', backgroundColor: 'var(--color-surface-subtle, #F8F6F2)', border: '1px solid var(--color-border, #E8E5DD)' }}>
              <h4 style={{ fontSize: '15px', fontWeight: '700', marginBottom: '6px', color: 'var(--color-text-primary)' }}>
                Let's Meet Pro Pass — ₹499/mo | ₹4,990/yr
              </h4>
              <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                Fixed-duration community membership (₹499/month or ₹4,990/year, inclusive of 18% GST). Grants verified member status, priority RSVP to curated community meetups, direct messaging with attending members, and digital admission QR passes.
              </p>
            </div>

            <div style={{ padding: '16px', borderRadius: 'var(--radius-md, 8px)', backgroundColor: 'var(--color-surface-subtle, #F8F6F2)', border: '1px solid var(--color-border, #E8E5DD)' }}>
              <h4 style={{ fontSize: '15px', fontWeight: '700', marginBottom: '6px', color: 'var(--color-text-primary)' }}>
                Meetup Tickets & Passes
              </h4>
              <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                Admission passes for curated, admin-managed in-person gatherings with single-use verifiable dynamic QR codes. Ticket fees cover venue reservation, catering/refreshments, and event hosting.
              </p>
            </div>
          </div>
        </section>

        {/* Section 2 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            2. Transparent Pricing & Taxes
          </h2>
          <ul style={{ paddingLeft: '24px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li><strong>Prices Displayed:</strong> All fees are stated in Indian Rupees (INR). Our standard membership fee is ₹499.00 per month or ₹4,990.00 per year (inclusive of 18% statutory GST). Pricing is strictly uniform and non-discriminatory across all adult members regardless of gender.</li>
            <li><strong>Non-Recurring Debits:</strong> Membership plans operate on a fixed-term pre-paid basis. We do NOT automatically renew or charge your card without your explicit consent or a valid RBI-compliant e-mandate.</li>
            <li><strong>Digital Entitlement:</strong> Paid benefits activate automatically upon verified server-side cryptographic confirmation from PhonePe or authorized gateway.</li>
          </ul>
        </section>

        {/* Section 3 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            3. Payment Processing via PhonePe & UPI
          </h2>
          <p>
            Let's Meet integrates with <strong>PhonePe</strong> and RBI-licensed payment aggregators.
          </p>
          <ul style={{ paddingLeft: '24px', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li><strong>Security:</strong> All transactions comply with PCI-DSS Level 1 standards. Let's Meet does not store raw credit/debit card numbers or UPI PINs.</li>
            <li><strong>Signature Verification:</strong> In compliance with security standards, frontend callbacks alone never activate entitlements. Activation occurs only after backend verification of cryptographic order signatures.</li>
            <li><strong>Concierge Verification:</strong> In case of bank timeouts or transaction delays, our concierge team can verify valid transaction reference IDs from the administrative payments panel.</li>
          </ul>
        </section>

        {/* Section 4 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            4. Cancellation & Refund Eligibility Rules
          </h2>
          <p>
            Because Let's Meet delivers immediate digital entitlements and reserves limited-capacity event seats, the following refund rules apply:
          </p>

          <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ padding: '16px', borderRadius: 'var(--radius-md, 8px)', backgroundColor: 'var(--color-surface-subtle, #F8F6F2)', border: '1px solid var(--color-border, #E8E5DD)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <CheckCircle2 size={18} style={{ color: 'var(--color-success, #267A49)' }} />
                <h4 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--color-text-primary)', margin: 0 }}>
                  Eligible for Full Refund
                </h4>
              </div>
              <ul style={{ paddingLeft: '24px', marginTop: '6px', fontSize: '13px', color: 'var(--color-text-secondary)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <li><strong>Duplicate Debits:</strong> If your bank account or card is debited twice for a single order due to a network glitch.</li>
                <li><strong>Entitlement Delivery Failure:</strong> If payment is confirmed by the gateway but Let's Meet’s systems fail to activate the purchased tier within 24 hours of report.</li>
                <li><strong>Event Cancellation by Let's Meet:</strong> If an admin-managed Meetup is cancelled by Let's Meet and no alternative date is acceptable to you.</li>
                <li><strong>Timely Meetup Ticket Cancellation:</strong> Ticket cancellation requests submitted at least <strong>24 hours prior</strong> to the scheduled event start time.</li>
              </ul>
            </div>

            <div style={{ padding: '16px', borderRadius: 'var(--radius-md, 8px)', backgroundColor: 'var(--color-surface-subtle, #F8F6F2)', border: '1px solid var(--color-border, #E8E5DD)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <AlertCircle size={18} style={{ color: 'var(--color-danger, #C53030)' }} />
                <h4 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--color-text-primary)', margin: 0 }}>
                  Ineligible for Refund
                </h4>
              </div>
              <ul style={{ paddingLeft: '24px', marginTop: '6px', fontSize: '13px', color: 'var(--color-text-secondary)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <li><strong>Activated Memberships:</strong> Once a membership tier is active and benefits have been utilized, partial or pro-rata refunds are not granted.</li>
                <li><strong>Account Termination for Misconduct:</strong> If your account is suspended or terminated for violating our Community Guidelines (e.g. harassment, fraud, impersonation).</li>
                <li><strong>Late Meetup Cancellation / No-Show:</strong> Failure to attend an event or cancellation requests made less than 24 hours before the event start.</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Section 5 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            5. Handling Failed Payments &amp; Bank Timeouts
          </h2>
          <p>
            If your bank account was debited but your Let's Meet dashboard shows "Pending" or "Failed":
          </p>
          <ul style={{ paddingLeft: '24px', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li><strong>Automated Bank Reconciliation:</strong> Most bank gateway timeouts automatically reverse back to your source account within <strong>5 to 7 banking days</strong> without any intervention.</li>
            <li><strong>Concierge Resolution:</strong> You can submit your PhonePe transaction reference ID or UPI Reference Number (UTR) via your <NavLink to="/membership" style={{ color: 'var(--color-primary, #B8324F)' }}>Membership Page</NavLink> for manual concierge verification.</li>
          </ul>
        </section>

        {/* Section 6 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            6. Refund Processing Stages & Timelines
          </h2>
          <p>
            When a refund is approved by our billing team:
          </p>
          <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', padding: '12px', backgroundColor: '#FFFFFF', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
              <Clock size={20} style={{ color: 'var(--color-primary)' }} />
              <div style={{ fontSize: '13px' }}>
                <strong>Stage 1 — Review & Approval:</strong> Reviewed by Let's Meet finance within <strong>24 to 48 business hours</strong>.
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', padding: '12px', backgroundColor: '#FFFFFF', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
              <RefreshCw size={20} style={{ color: 'var(--color-primary)' }} />
              <div style={{ fontSize: '13px' }}>
                <strong>Stage 2 — Gateway Reversal:</strong> Initiated directly via PhonePe / Payment Gateway API to the original source account.
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', padding: '12px', backgroundColor: '#FFFFFF', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
              <CheckCircle2 size={20} style={{ color: 'var(--color-success)' }} />
              <div style={{ fontSize: '13px' }}>
                <strong>Stage 3 — Bank Credit:</strong> UPI payments typically reflect within <strong>2 to 4 business days</strong>; Credit/Debit cards & NetBanking reflect within <strong>5 to 7 business days</strong> as per standard RBI clearing cycles.
              </div>
            </div>
          </div>
        </section>

        {/* Section 7 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            7. Billing Support, Escalations & Grievance Redressal
          </h2>
          <p>
            If you encounter any payment issue, duplicate debit, or require assistance with an event pass, please reach out directly:
          </p>
          <div style={{
            marginTop: '12px',
            padding: '18px',
            borderRadius: 'var(--radius-md, 8px)',
            backgroundColor: 'var(--color-surface-subtle, #F8F6F2)',
            border: '1px solid var(--color-border, #E8E5DD)',
            fontSize: '14px',
            lineHeight: 1.7,
          }}>
            <div><strong>Billing &amp; Compliance Officer:</strong> Shwetlana Hanumant Wavare</div>
            <div><strong>Entity:</strong> Let's Meet Technologies</div>
            <div><strong>Direct Contact Phone:</strong> <a href="tel:+917710836333" style={{ color: 'var(--color-primary, #B8324F)', fontWeight: '600', textDecoration: 'none' }}>+91 77108 36333</a></div>
            <div><strong>Customer Support Email:</strong> <a href="mailto:support@letsmeet.in" style={{ color: 'var(--color-primary, #B8324F)', fontWeight: '600' }}>support@letsmeet.in</a></div>
            <div><strong>Grievance Redressal Email:</strong> <a href="mailto:grievance@letsmeet.in" style={{ color: 'var(--color-primary, #B8324F)', fontWeight: '600' }}>grievance@letsmeet.in</a></div>
            <div><strong>Official Address:</strong> B-402, Spectrum Tower, Mindspace, Malad West, Mumbai, Maharashtra 400064, India</div>
            <div style={{ marginTop: '6px' }}><strong>Direct Escalation:</strong> <NavLink to="/grievance" style={{ color: 'var(--color-primary, #B8324F)', fontWeight: '600' }}>Submit Grievance Ticket</NavLink></div>
          </div>
        </section>
      </div>
    </LegalLayout>
  );
};

export default RefundPolicyPage;
