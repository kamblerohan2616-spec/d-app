import React from 'react';
import { NavLink } from 'react-router-dom';
import LegalLayout from './LegalLayout';
import { Shield, Lock, Eye, EyeOff, FileCheck, Database, UserCheck, AlertTriangle } from 'lucide-react';

export const PrivacyPage = () => {
  return (
    <LegalLayout
      title="Privacy Policy & Data Notice"
      subtitle="How Let's Meet collects, safeguards, processes, and respects your personal data in accordance with the Digital Personal Data Protection Act, 2023 (DPDP Act) and the Information Technology Act, 2000."
      badgeText="DPDP Act 2023 Compliance"
      effectiveDate="October 2026"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        {/* Core Notice Banner */}
        <div style={{
          padding: '18px 20px',
          borderRadius: 'var(--radius-lg, 12px)',
          backgroundColor: 'var(--color-accent-gold-soft, #FAF7EF)',
          border: '1.5px solid var(--color-accent-gold-border, #E8DCC2)',
          display: 'flex',
          gap: '14px',
          alignItems: 'flex-start',
        }}>
          <Shield size={24} style={{ color: 'var(--color-accent-gold-text, #8A6822)', flexShrink: 0, marginTop: '2px' }} />
          <div style={{ fontSize: '14px', color: 'var(--color-text-primary, #1C2024)', lineHeight: 1.6 }}>
            <strong>Our Commitment to Data Privacy:</strong> Let's Meet operates as a <strong>Data Fiduciary</strong> under the Digital Personal Data Protection Act, 2023. We practice strict data minimization: we collect only what is strictly necessary to introduce you to compatible partners, safeguard your interactions, and process event bookings. We never sell your personal data, and we do not record your private audio or video calls.
          </div>
        </div>

        {/* Section 1 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            1. Data Fiduciary Identity & Scope
          </h2>
          <p>
            This Privacy Policy governs the processing of digital personal data by Let's Meet ("Company", "we", "us", "our") through our intentional discovery web application, mobile interfaces, and curated meetups.
          </p>
          <p style={{ marginTop: '10px' }}>
            For queries or data principal rights under Section 12 of the DPDP Act 2023, you may contact our designated Grievance Officer and Data Protection Coordinator via our <NavLink to="/grievance" style={{ color: 'var(--color-primary, #B8324F)', fontWeight: '600' }}>Grievance Redressal Portal</NavLink> or submit an erasure request via our <NavLink to="/account-deletion" style={{ color: 'var(--color-primary, #B8324F)', fontWeight: '600' }}>Data Rights Portal</NavLink>.
          </p>
        </section>

        {/* Section 2 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            2. Personal Data We Actually Collect
          </h2>
          <p>
            Based on our technical architecture, Let's Meet collects and processes only the following categories of information:
          </p>

          <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ padding: '16px', borderRadius: 'var(--radius-md, 8px)', backgroundColor: 'var(--color-surface-subtle, #F8F6F2)', border: '1px solid var(--color-border, #E8E5DD)' }}>
              <h4 style={{ fontSize: '15px', fontWeight: '700', marginBottom: '6px', color: 'var(--color-text-primary)' }}>
                A. Account Registration & Credentials
              </h4>
              <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                Your legal first name, last name, primary email address, date of birth (to verify 18+ eligibility), gender identity, and a cryptographically salted and hashed password (BCrypt). We do not have access to your plain-text password.
              </p>
            </div>

            <div style={{ padding: '16px', borderRadius: 'var(--radius-md, 8px)', backgroundColor: 'var(--color-surface-subtle, #F8F6F2)', border: '1px solid var(--color-border, #E8E5DD)' }}>
              <h4 style={{ fontSize: '15px', fontWeight: '700', marginBottom: '6px', color: 'var(--color-text-primary)' }}>
                B. Discovery Profile & Intentional Compatibility Responses
              </h4>
              <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                City, state/country, relationship intentions (e.g. Marriage, Serious Partnership), profession, education, height, personal bios, questionnaire responses across our 5 Compatibility Pillars (Relationship Intentions, Values & Family, Lifestyle Rhythms, Interests, and Proximity), and matchmaker preferences.
              </p>
            </div>

            <div style={{ padding: '16px', borderRadius: 'var(--radius-md, 8px)', backgroundColor: 'var(--color-surface-subtle, #F8F6F2)', border: '1px solid var(--color-border, #E8E5DD)' }}>
              <h4 style={{ fontSize: '15px', fontWeight: '700', marginBottom: '6px', color: 'var(--color-text-primary)' }}>
                C. Profile Photographs & Private Photo Shield
              </h4>
              <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                Photographs you deliberately upload to your public profile gallery. If you designate photos to your Private Shield gallery, they remain encrypted and blurred, displayed only to specific members whom you explicitly approve.
              </p>
            </div>

            <div style={{ padding: '16px', borderRadius: 'var(--radius-md, 8px)', backgroundColor: 'var(--color-surface-subtle, #F8F6F2)', border: '1px solid var(--color-border, #E8E5DD)' }}>
              <h4 style={{ fontSize: '15px', fontWeight: '700', marginBottom: '6px', color: 'var(--color-text-primary)' }}>
                D. Communications, Chats & Calling Metadata
              </h4>
              <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                Direct text messages exchanged with accepted matches, structured date invitations, read receipts, and online status.
                <br /><br />
                <strong>Audio/Video Calls:</strong> Our audio and video calling utilizes secure peer-to-peer WebRTC signaling. <strong>Let's Meet does NOT record, listen to, or store the audio or video content of your personal calls.</strong> Only technical session signaling metadata (call timestamps, participant IDs, duration) is logged for security and diagnostic purposes.
              </p>
            </div>

            <div style={{ padding: '16px', borderRadius: 'var(--radius-md, 8px)', backgroundColor: 'var(--color-surface-subtle, #F8F6F2)', border: '1px solid var(--color-border, #E8E5DD)' }}>
              <h4 style={{ fontSize: '15px', fontWeight: '700', marginBottom: '6px', color: 'var(--color-text-primary)' }}>
                E. Payment & Transaction References
              </h4>
              <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                When purchasing memberships, boosts, or meetup tickets, transactions are processed by Razorpay. We receive and store only the transaction reference ID, Razorpay order ID, payment status, amount, and timestamp. <strong>Let's Meet NEVER receives, processes, or stores your credit/debit card numbers, CVVs, or UPI PINs.</strong>
              </p>
            </div>

            <div style={{ padding: '16px', borderRadius: 'var(--radius-md, 8px)', backgroundColor: 'var(--color-surface-subtle, #F8F6F2)', border: '1px solid var(--color-border, #E8E5DD)' }}>
              <h4 style={{ fontSize: '15px', fontWeight: '700', marginBottom: '6px', color: 'var(--color-text-primary)' }}>
                F. Meetup Bookings & QR Admission Passes
              </h4>
              <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                Meetup registrations, ticket tiers, attendee names, attendance check-in timestamps, and single-use digital QR tokens used for on-site admission.
              </p>
            </div>

            <div style={{ padding: '16px', borderRadius: 'var(--radius-md, 8px)', backgroundColor: 'var(--color-surface-subtle, #F8F6F2)', border: '1px solid var(--color-border, #E8E5DD)' }}>
              <h4 style={{ fontSize: '15px', fontWeight: '700', marginBottom: '6px', color: 'var(--color-text-primary)' }}>
                G. Security, Auditing & Consent Logs
              </h4>
              <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                IP address, user-agent headers, session authentication tokens, timestamps of policy acceptance (Terms, Privacy Policy version), and audit logs of administrative actions.
              </p>
            </div>
          </div>
        </section>

        {/* Section 3 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            3. Data Minimization: What We Do NOT Collect
          </h2>
          <div style={{
            padding: '16px',
            borderRadius: 'var(--radius-md, 8px)',
            backgroundColor: 'var(--color-success-soft, #EDF7F1)',
            border: '1px solid var(--color-success-border, #BCE2CE)',
            fontSize: '14px',
            color: 'var(--color-text-primary)',
            lineHeight: 1.6,
          }}>
            In accordance with strict statutory data minimization principles:
            <ul style={{ paddingLeft: '20px', marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <li>We do <strong>NOT</strong> mandate or collect Aadhaar, PAN card, or government identity numbers for regular platform participation.</li>
              <li>We do <strong>NOT</strong> track continuous background GPS location. Location is limited to city/state declared by you.</li>
              <li>We do <strong>NOT</strong> scrape or access your device phonebook contacts or private files.</li>
              <li>We do <strong>NOT</strong> record or store the audio or video of private calls.</li>
              <li>We do <strong>NOT</strong> sell or trade your personal data to advertising networks or data brokers.</li>
            </ul>
          </div>
        </section>

        {/* Section 4 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            4. Purpose & Lawful Grounds for Processing (DPDP Act)
          </h2>
          <p>
            Under Sections 4 and 6 of the DPDP Act 2023, we process your personal data on the lawful ground of your <strong>free, specific, informed, unconditional, and unambiguous consent</strong>, as well as for certain legitimate uses:
          </p>
          <ul style={{ paddingLeft: '24px', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li><strong>Service Delivery:</strong> To generate compatibility scores, facilitate respectful introductions, deliver chat and calling, and administer meetups;</li>
            <li><strong>Safety & Integrity:</strong> To prevent harassment, detect fraudulent profiles, enforce community standards, and moderate reported abuse;</li>
            <li><strong>Financial Processing:</strong> To complete ticket purchases, activate subscriptions, and maintain mandatory statutory tax and accounting invoices;</li>
            <li><strong>Legal & Regulatory Compliance:</strong> To comply with lawful orders issued under the IT Act 2000, IT Rules 2021, and directions issued by law enforcement authorities.</li>
          </ul>
        </section>

        {/* Section 5 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            5. Data Sharing & Third-Party Processors
          </h2>
          <p>
            We only disclose your personal data to trusted service providers operating under strict contractual data protection agreements:
          </p>
          <ul style={{ paddingLeft: '24px', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li><strong>Payment Aggregator:</strong> Razorpay Software Private Limited (for processing payments, refunds, and generating tax invoices);</li>
            <li><strong>Cloud Infrastructure & Database Hosting:</strong> Tier-4 certified cloud servers located within Indian data centers with end-to-end encryption;</li>
            <li><strong>Transactional Communications:</strong> Email delivery providers for dispatching verification codes, booking confirmations, and security notices;</li>
            <li><strong>Law Enforcement:</strong> Only when strictly mandated by a valid judicial warrant or written notice issued under Section 91 of the Code of Criminal Procedure, 1973 (or Bharatiya Nagarik Suraksha Sanhita, 2023).</li>
          </ul>
        </section>

        {/* Section 6 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            6. Data Security Safeguards (SPDI Rules & IT Act 43A)
          </h2>
          <p>
            We maintain comprehensive technical and organizational safeguards:
          </p>
          <ul style={{ paddingLeft: '24px', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li><strong>Encryption in Transit:</strong> All HTTP communications are enforced over TLS 1.3 encryption with modern cipher suites.</li>
            <li><strong>Password Protection:</strong> Passwords are cryptographically hashed using salted BCrypt with high workload factors.</li>
            <li><strong>Access Controls:</strong> Server-side role-based access control (RBAC) ensures administrative and moderation logs are strictly partitioned and audited.</li>
            <li><strong>Private Photo Shield:</strong> Private photo URLs are protected against unauthorized enumeration and only accessible upon explicit token approval.</li>
          </ul>
        </section>

        {/* Section 7 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            7. Data Retention & Account Deletion Protocol
          </h2>
          <p>
            We retain personal data only for as long as necessary to fulfill the purposes for which it was collected or to comply with statutory legal requirements.
          </p>
          <ul style={{ paddingLeft: '24px', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li><strong>Active Accounts:</strong> Profile, messages, and photos are retained while your membership remains active.</li>
            <li><strong>Account Erasure:</strong> When you delete your account, your profile is permanently deactivated, and personal matching records are purged or anonymized.</li>
            <li><strong>Statutory Retention Exceptions:</strong> Financial transaction records, tax invoices, and payment references are retained for the statutory period mandated under the Central Goods and Services Tax Act, 2017 (CGST Act) and the Prevention of Money Laundering Act, 2002 (PMLA).</li>
          </ul>
        </section>

        {/* Section 8 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            8. Data Principal Rights under DPDP Act 2023
          </h2>
          <p>
            As a Data Principal under Section 11, 12, and 13 of the Digital Personal Data Protection Act, 2023, you enjoy statutory rights:
          </p>
          <ul style={{ paddingLeft: '24px', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li><strong>Right to Access Information:</strong> Request a summary of personal data processed by Let's Meet and identity of third parties with whom data has been shared;</li>
            <li><strong>Right to Correction & Erasure:</strong> Correct inaccurate information or request erasure of your personal data;</li>
            <li><strong>Right of Grievance Redressal:</strong> Submit a complaint to our Grievance Officer, and if unsatisfied, escalate to the Data Protection Board of India;</li>
            <li><strong>Right to Nominate:</strong> Nominate another individual to exercise your rights in the event of death or incapacity;</li>
            <li><strong>Right to Withdraw Consent:</strong> You may withdraw your consent at any time, subject to the lawful consequences of service termination.</li>
          </ul>
          <p style={{ marginTop: '12px' }}>
            To exercise these rights, submit a request via our <NavLink to="/account-deletion" style={{ color: 'var(--color-primary, #B8324F)', fontWeight: '600' }}>Data Rights Portal</NavLink>.
          </p>
        </section>

        {/* Section 9 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            9. Incident Response & Security Breaches
          </h2>
          <p>
            In the event of any security incident affecting personal data, Let's Meet maintains an incident response protocol aligned with CERT-In directions and Section 8(6) of the DPDP Act 2023. We shall notify the Data Protection Board of India and affected Data Principals in the prescribed form and manner.
          </p>
        </section>

        {/* Section 10 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            10. Children's Data & Age Prohibition
          </h2>
          <p>
            In strict compliance with Section 9 of the DPDP Act 2023, Let's Meet does not process personal data of children (defined under Indian law as individuals under 18 years of age) and prohibits tracking, behavioral monitoring, or targeted advertising directed at children. If we discover an account has been registered by a minor, it is permanently purged immediately.
          </p>
        </section>

        {/* Section 11 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            11. Contact Our Grievance Officer
          </h2>
          <p>
            For any questions, clarifications, or grievances regarding this Privacy Policy or your personal data, please contact our designated officer:
          </p>
          <div style={{
            marginTop: '12px',
            padding: '16px',
            borderRadius: 'var(--radius-md, 8px)',
            backgroundColor: 'var(--color-surface-subtle, #F8F6F2)',
            border: '1px solid var(--color-border, #E8E5DD)',
            fontSize: '14px',
            lineHeight: 1.6,
          }}>
            <strong>Grievance Officer:</strong> Designate Grievance Officer<br />
            <strong>Company:</strong> Let's Meet Technologies<br />
            <strong>Email:</strong> <a href="mailto:grievance@letsmeet.in" style={{ color: 'var(--color-primary, #B8324F)', fontWeight: '600' }}>grievance@letsmeet.in</a><br />
            <strong>Direct Portal:</strong> <NavLink to="/grievance" style={{ color: 'var(--color-primary, #B8324F)', fontWeight: '600' }}>Submit Grievance Ticket</NavLink><br />
            <strong>Statutory SLA:</strong> Acknowledged within 24 hours; resolved within 15 calendar days under Rule 3(2) of the IT Rules 2021.
          </div>
        </section>
      </div>
    </LegalLayout>
  );
};

export default PrivacyPage;
