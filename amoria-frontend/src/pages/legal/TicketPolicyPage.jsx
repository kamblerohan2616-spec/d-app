import React from 'react';
import { NavLink } from 'react-router-dom';
import LegalLayout from './LegalLayout';
import { Ticket, QrCode, Shield, MapPin, Calendar, AlertTriangle, Users } from 'lucide-react';

export const TicketPolicyPage = () => {
  return (
    <LegalLayout
      title="Meetups & Ticket Policy"
      subtitle="Operational rules, digital QR admission passes, cancellation terms, and attendee safety guidelines governing all Let's Meet curated events."
      badgeText="Event Guidelines"
      effectiveDate="October 2026"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        {/* Banner */}
        <div style={{
          padding: '18px 20px',
          borderRadius: 'var(--radius-lg, 12px)',
          backgroundColor: 'var(--color-primary-soft, #FDF2F4)',
          border: '1.5px solid var(--color-primary-border, rgba(184, 50, 79, 0.25))',
          display: 'flex',
          gap: '14px',
          alignItems: 'flex-start',
        }}>
          <Ticket size={24} style={{ color: 'var(--color-primary, #B8324F)', flexShrink: 0, marginTop: '2px' }} />
          <div style={{ fontSize: '14px', color: 'var(--color-text-primary, #1C2024)', lineHeight: 1.6 }}>
            <strong>Curated Offline Experiences:</strong> Let's Meet hosts intentionally designed, admin-managed in-person gatherings to help members connect authentically in safe, elegant venues. Every ticket issued includes a single-use verifiable digital QR code subject to our Right of Admission Reserved policy.
          </div>
        </div>

        {/* Section 1 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            1. Admin-Managed Meetup Architecture
          </h2>
          <p>
            To maintain safety and quality, all public events on Let's Meet are exclusively created, verified, and administered by the Let's Meet events team. Individual users cannot create or publish public commercial meetups.
          </p>
          <div style={{ marginTop: '14px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px' }}>
            <div style={{ padding: '14px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-surface-subtle)', border: '1px solid var(--color-border)' }}>
              <strong>1. City Explorer Meetups:</strong> Curated architectural walks, heritage dining, and cultural explorations across premier Indian metropolitan destinations.
            </div>
            <div style={{ padding: '14px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-surface-subtle)', border: '1px solid var(--color-border)' }}>
              <strong>2. Common Interest Meetups:</strong> Book clubs, fine culinary tasting sessions, and specialized hobby roundtables.
            </div>
            <div style={{ padding: '14px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-surface-subtle)', border: '1px solid var(--color-border)' }}>
              <strong>3. Business & Networking Meetups:</strong> Executive mixers and entrepreneurship roundtables for accomplished professionals.
            </div>
            <div style={{ padding: '14px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-surface-subtle)', border: '1px solid var(--color-border)' }}>
              <strong>4. Social & Friendship Meetups:</strong> Low-pressure weekend brunches, acoustic evenings, and relaxed social mixers.
            </div>
            <div style={{ padding: '14px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-surface-subtle)', border: '1px solid var(--color-border)' }}>
              <strong>5. Learning & Skill Meetups:</strong> Interactive masterclasses, pottery workshops, culinary experiences, and lifestyle seminars.
            </div>
          </div>
        </section>

        {/* Section 2 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            2. Ticket Booking & Payment Verification
          </h2>
          <ul style={{ paddingLeft: '24px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li><strong>Capacities & Allocation:</strong> Each event specifies a strict maximum venue capacity. Bookings are processed on a first-come, first-served basis.</li>
            <li><strong>Ticket Tiers:</strong> Events may provide multiple ticket categories (e.g. Early Bird, Standard Member Pass, VIP Reserved). Ticket inclusions and perks are listed on the meetup dossier.</li>
            <li><strong>Verified Payment:</strong> Tickets are confirmed and delivered to your <NavLink to="/my-tickets" style={{ color: 'var(--color-primary)' }}>My Tickets</NavLink> dashboard only after PhonePe / authorized payment gateway verification is complete.</li>
          </ul>
        </section>

        {/* Section 3 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            3. Digital QR Admission & Anti-Scalping Controls
          </h2>
          <div style={{ padding: '16px', borderRadius: 'var(--radius-md)', backgroundColor: '#FFFFFF', border: '1px solid var(--color-border)', display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
            <QrCode size={36} style={{ color: 'var(--color-primary)', flexShrink: 0 }} />
            <div style={{ fontSize: '14px', lineHeight: 1.6 }}>
              <strong>Dynamic QR Pass Admission:</strong> Your confirmed ticket displays a unique, single-use QR pass within your account. At the event entrance, our concierge scans this code with the official Let's Meet check-in console.
              <br /><br />
              <strong>Anti-Duplication & Anti-Scalping:</strong> Each QR code can only be scanned once. Attempting to scan duplicate screenshots or forwarded copies will result in admission denial. Tickets are non-transferable and tied to your verified member profile.
            </div>
          </div>
        </section>

        {/* Section 4 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            4. Cancellation, Postponement & Refund Rules
          </h2>
          <ul style={{ paddingLeft: '24px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li><strong>Attendee Cancellation (24h Window):</strong> You may cancel your ticket up to <strong>24 hours prior</strong> to the scheduled event start time for a 100% refund credited back to your original payment method.</li>
            <li><strong>Cancellations Within 24h & No-Shows:</strong> Cancellations made less than 24 hours prior to the event, or failure to attend, are non-refundable as catering and venue costs are committed.</li>
            <li><strong>Event Cancellation by Let's Meet:</strong> If an event is cancelled by Let's Meet due to weather, venue issues, or unforeseen circumstances, attendees will receive a 100% full refund within 5 to 7 banking days.</li>
            <li><strong>Postponement / Venue Change:</strong> If an event is rescheduled or relocated, your ticket remains valid for the new date. If you cannot attend the revised schedule, you are entitled to a full refund upon timely request.</li>
          </ul>
        </section>

        {/* Section 5 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            5. Attendee Conduct & Right of Admission Reserved (ROAR)
          </h2>
          <p>
            To protect our members, Let's Meet enforces strict on-site conduct standards:
          </p>
          <ul style={{ paddingLeft: '24px', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li><strong>Right of Admission Reserved:</strong> Let's Meet concierge and venue security reserve the absolute right to refuse entry or expel any individual exhibiting aggressive, intoxicated, uninvited, or non-consensual behavior.</li>
            <li><strong>Consent & Discretion:</strong> Unsolicited photography or video recording of other attendees without their explicit consent is strictly prohibited.</li>
            <li><strong>Zero Tolerance for Harassment:</strong> Any attendee engaging in stalking, unwanted physical contact, or derogatory remarks will be escorted out immediately and permanently banned from Let's Meet with potential referral to law enforcement.</li>
          </ul>
        </section>

        {/* Section 6 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            6. On-Site Support & Meetup Ticketing Desk
          </h2>
          <p>
            If you need assistance with an upcoming event booking, admission verification, or ticket queries:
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
            <div><strong>Events &amp; Ticketing Lead:</strong> Shwetlana Hanumant Wavare</div>
            <div><strong>Entity:</strong> Let's Meet Technologies</div>
            <div><strong>Direct Contact Phone:</strong> <a href="tel:+917710836333" style={{ color: 'var(--color-primary, #B8324F)', fontWeight: '600', textDecoration: 'none' }}>+91 77108 36333</a></div>
            <div><strong>Events Desk Email:</strong> <a href="mailto:meetups@letsmeet.in" style={{ color: 'var(--color-primary, #B8324F)', fontWeight: '600' }}>meetups@letsmeet.in</a></div>
            <div><strong>Customer Support:</strong> <a href="mailto:support@letsmeet.in" style={{ color: 'var(--color-primary, #B8324F)', fontWeight: '600' }}>support@letsmeet.in</a></div>
            <div><strong>Grievance Email:</strong> <a href="mailto:grievance@letsmeet.in" style={{ color: 'var(--color-primary, #B8324F)', fontWeight: '600' }}>grievance@letsmeet.in</a></div>
            <div><strong>Office Address:</strong> B-402, Spectrum Tower, Mindspace, Malad West, Mumbai, Maharashtra 400064, India</div>
            <div style={{ marginTop: '6px' }}><strong>Manage Passes:</strong> <NavLink to="/my-tickets" style={{ color: 'var(--color-primary, #B8324F)', fontWeight: '600' }}>My Tickets Dashboard</NavLink></div>
          </div>
        </section>
      </div>
    </LegalLayout>
  );
};

export default TicketPolicyPage;
