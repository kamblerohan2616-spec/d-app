import React from 'react';
import { NavLink } from 'react-router-dom';
import LegalLayout from './LegalLayout';
import { HeartHandshake, ShieldAlert, Ban, PhoneCall, AlertTriangle, Eye, CheckCircle2 } from 'lucide-react';

export const CommunityGuidelinesPage = () => {
  return (
    <LegalLayout
      title="Community Guidelines & Safety Policy"
      subtitle="Our non-negotiable community values, anti-harassment rules, zero-tolerance policies, and safety protocols for online discovery and offline meetups."
      badgeText="Safety Standards"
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
          <HeartHandshake size={24} style={{ color: 'var(--color-primary, #B8324F)', flexShrink: 0, marginTop: '2px' }} />
          <div style={{ fontSize: '14px', color: 'var(--color-text-primary, #1C2024)', lineHeight: 1.6 }}>
            <strong>Our Philosophy: Community Trust & Professional Respect:</strong> Let's Meet is a curated community and professional networking platform for verified individuals seeking authentic professional, hobby, and community connections. We maintain an uncompromising zero-tolerance policy against disrespect, fraud, coercion, and abuse.
          </div>
        </div>

        {/* Section 1 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            1. Authenticity & Truthful Representation
          </h2>
          <ul style={{ paddingLeft: '24px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li><strong>Be Genuine:</strong> Use your real name, accurate profession, current city, and truthful networking and community interests.</li>
            <li><strong>Authentic Photographs:</strong> Upload recent photos clearly depicting you. The use of celebrities, stock photos, minors, AI deepfakes, or photos belonging to other people is strictly prohibited and results in immediate account suspension.</li>
            <li><strong>Single Identity:</strong> Each member may maintain only one active Let's Meet profile. Duplicate, shadow, or shared accounts will be terminated.</li>
          </ul>
        </section>

        {/* Section 2 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            2. Affirmative Consent & Personal Boundaries
          </h2>
          <ul style={{ paddingLeft: '24px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li><strong>Respect the Word "No":</strong> Consent must be continuous, unpressured, and clear. If a connection does not wish to chat, share photos, meet, or exchange contact numbers, honor their decision gracefully without pressure or insult.</li>
            <li><strong>No Unsolicited Explicit Content:</strong> Sending sexually explicit text messages, vulgar remarks, or unrequested intimate photos is strictly prohibited and constitutes an immediate permanent ban.</li>
            <li><strong>Privacy &amp; Boundaries Respect:</strong> Never harass or pressure members to reveal personal contact numbers, off-platform accounts, or private media. Sharing is strictly at each member's voluntary discretion.</li>
          </ul>
        </section>

        {/* Section 3 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            3. Zero Tolerance for Prohibited Conduct
          </h2>
          <p>
            The following actions result in immediate, non-appealable termination and potential law enforcement referral:
          </p>
          <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ padding: '14px', backgroundColor: 'var(--color-danger-soft, #FDF1F1)', border: '1px solid rgba(197, 48, 48, 0.25)', borderRadius: 'var(--radius-md)' }}>
              <strong style={{ color: 'var(--color-danger, #C53030)' }}>Harassment, Stalking & Threats:</strong> Repeated unwanted contact, intimidation, stalking in person or online, blackmail, or abusive speech will not be tolerated.
            </div>

            <div style={{ padding: '14px', backgroundColor: 'var(--color-danger-soft, #FDF1F1)', border: '1px solid rgba(197, 48, 48, 0.25)', borderRadius: 'var(--radius-md)' }}>
              <strong style={{ color: 'var(--color-danger, #C53030)' }}>Non-Consensual Intimate Imagery (NCII):</strong> Transmitting, sharing, or threatening to share non-consensual images or engaging in sextortion is a serious criminal offense under Section 66E and 67 of the IT Act, 2000 and the Bharatiya Nyaya Sanhita, 2023. We immediately preserve forensic evidence and report perpetrators to police authorities.
            </div>

            <div style={{ padding: '14px', backgroundColor: 'var(--color-danger-soft, #FDF1F1)', border: '1px solid rgba(197, 48, 48, 0.25)', borderRadius: 'var(--radius-md)' }}>
              <strong style={{ color: 'var(--color-danger, #C53030)' }}>Financial Fraud & Commercial Solicitation:</strong> Seeking financial loans, emergency funds, cryptocurrency investments, pyramid schemes, or promoting commercial escort, adult entertainment, or escort services is completely forbidden.
            </div>

            <div style={{ padding: '14px', backgroundColor: 'var(--color-danger-soft, #FDF1F1)', border: '1px solid rgba(197, 48, 48, 0.25)', borderRadius: 'var(--radius-md)' }}>
              <strong style={{ color: 'var(--color-danger, #C53030)' }}>Hate Speech & Discrimination:</strong> Content promoting hatred, casteism, violence, religious hostility, misogyny, or discrimination based on race, sexual orientation, or disability is banned.
            </div>
          </div>
        </section>

        {/* Section 4 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            4. Offline In-Person Safety Guidelines
          </h2>
          <p>
            When transitioning from digital conversations to real-world community events, coffee chats, or Meetups, always prioritize personal safety:
          </p>
          <ul style={{ paddingLeft: '24px', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li><strong>Meet in Public Venues:</strong> Choose public cafes, co-working spaces, or official meetup venues for your initial meetings. Never meet in secluded spots or private residences.</li>
            <li><strong>Arrange Your Own Transportation:</strong> Travel independently so that you retain control of when you arrive and when you leave.</li>
            <li><strong>Inform Trusted Friends:</strong> Share meetup details, location, and host/attendee information with a colleague, friend, or family member.</li>
            <li><strong>Stay Clear-Headed:</strong> Exercise moderation with alcohol and never leave drinks or personal bags unattended.</li>
            <li><strong>Never Send Money:</strong> Legitimate community members will never ask you for money or personal wire transfers. If anyone asks for cash, UPI transfers, or investments, cease communication and report them immediately.</li>
          </ul>
        </section>

        {/* Section 5 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            5. In-App Safety Tools: Report & Discreet Block
          </h2>
          <p>
            You have full control over your experience on Let's Meet:
          </p>
          <ul style={{ paddingLeft: '24px', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li><strong>Discreet Block:</strong> Block any user directly from their profile or chat. They are not notified; they simply can no longer see your profile, chat, or connect with you. Manage blocked accounts in <NavLink to="/safety" style={{ color: 'var(--color-primary)' }}>Safety Hub</NavLink>.</li>
            <li><strong>Report Member:</strong> Use the "Report" button on profiles or chat threads. All reports are routed to our 24/7 Trust & Safety moderation team for priority review.</li>
          </ul>
        </section>

        {/* Section 6 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            6. Emergency Contacts & Statutory Helplines (India)
          </h2>
          <p>
            If you or someone you know is in immediate physical danger, experiencing domestic distress, or a victim of cyber extortion:
          </p>
          <div style={{ marginTop: '14px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px' }}>
            <div style={{ padding: '16px', borderRadius: 'var(--radius-md)', backgroundColor: '#FFFFFF', border: '1px solid var(--color-border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <PhoneCall size={18} style={{ color: 'var(--color-primary)' }} />
                <strong>National Police Helpline:</strong>
              </div>
              <div style={{ fontSize: '18px', fontWeight: '800', color: 'var(--color-primary)' }}>112</div>
              <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>24/7 all-India emergency emergency response</p>
            </div>

            <div style={{ padding: '16px', borderRadius: 'var(--radius-md)', backgroundColor: '#FFFFFF', border: '1px solid var(--color-border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <PhoneCall size={18} style={{ color: 'var(--color-primary)' }} />
                <strong>National Cyber Crime Portal:</strong>
              </div>
              <div style={{ fontSize: '18px', fontWeight: '800', color: 'var(--color-primary)' }}>1930</div>
              <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>Online reporting: <a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer" style={{ color: 'var(--color-primary)' }}>cybercrime.gov.in</a></p>
            </div>

            <div style={{ padding: '16px', borderRadius: 'var(--radius-md)', backgroundColor: '#FFFFFF', border: '1px solid var(--color-border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <PhoneCall size={18} style={{ color: 'var(--color-primary)' }} />
                <strong>National Women’s Helpline:</strong>
              </div>
              <div style={{ fontSize: '18px', fontWeight: '800', color: 'var(--color-primary)' }}>181</div>
              <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>Confidential round-the-clock support for women</p>
            </div>
          </div>
        </section>

        {/* Section 7 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            7. Community Trust, Safety & Grievance Contact
          </h2>
          <p>
            If you experience behavior that violates these Community Guidelines, or require direct assistance regarding trust and safety:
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
            <div><strong>Compliance &amp; Safety Officer:</strong> Shwetlana Hanumant Wavare</div>
            <div><strong>Entity:</strong> Let's Meet Technologies</div>
            <div><strong>Official Direct Phone:</strong> <a href="tel:+917710836333" style={{ color: 'var(--color-primary, #B8324F)', fontWeight: '600', textDecoration: 'none' }}>+91 77108 36333</a></div>
            <div><strong>Trust &amp; Safety Support:</strong> <a href="mailto:support@letsmeet.in" style={{ color: 'var(--color-primary, #B8324F)', fontWeight: '600' }}>support@letsmeet.in</a></div>
            <div><strong>Statutory Grievance Email:</strong> <a href="mailto:grievance@letsmeet.in" style={{ color: 'var(--color-primary, #B8324F)', fontWeight: '600' }}>grievance@letsmeet.in</a></div>
            <div><strong>Office Address:</strong> B-402, Spectrum Tower, Mindspace, Malad West, Mumbai, Maharashtra 400064, India</div>
            <div style={{ marginTop: '6px' }}><strong>Online Grievance Form:</strong> <NavLink to="/grievance" style={{ color: 'var(--color-primary, #B8324F)', fontWeight: '600' }}>File Incident Report</NavLink></div>
          </div>
        </section>
      </div>
    </LegalLayout>
  );
};

export default CommunityGuidelinesPage;
