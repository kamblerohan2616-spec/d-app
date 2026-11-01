import React from 'react';
import { NavLink } from 'react-router-dom';
import LegalLayout from './LegalLayout';
import { ShieldCheck, AlertTriangle, Scale, Lock, Heart, FileText, CheckCircle2 } from 'lucide-react';

export const TermsPage = () => {
  return (
    <LegalLayout
      title="Terms & Conditions of Service"
      subtitle="The binding contractual agreement governing your membership, discover journeys, community interactions, and commercial transactions on Let's Meet."
      badgeText="Contractual Agreement"
      effectiveDate="October 2026"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        {/* Important Warning Banner */}
        <div style={{
          padding: '18px 20px',
          borderRadius: 'var(--radius-lg, 12px)',
          backgroundColor: 'var(--color-primary-soft, #FDF2F4)',
          border: '1.5px solid var(--color-primary-border, rgba(184, 50, 79, 0.25))',
          display: 'flex',
          gap: '14px',
          alignItems: 'flex-start',
        }}>
          <Scale size={24} style={{ color: 'var(--color-primary, #B8324F)', flexShrink: 0, marginTop: '2px' }} />
          <div style={{ fontSize: '14px', color: 'var(--color-text-primary, #1C2024)', lineHeight: 1.6 }}>
            <strong>Mandatory Legal Notice:</strong> By accessing, browsing, registering for an account, or purchasing memberships or event tickets on Let's Meet ("Platform"), you acknowledge that you have read, understood, and agreed to be legally bound by these Terms & Conditions ("Terms"), our <NavLink to="/privacy" style={{ color: 'var(--color-primary, #B8324F)', fontWeight: '600' }}>Privacy Policy</NavLink>, and our <NavLink to="/community-guidelines" style={{ color: 'var(--color-primary, #B8324F)', fontWeight: '600' }}>Community Guidelines</NavLink>. If you do not agree, you must not access or use the Platform.
          </div>
        </div>

        {/* Section 1 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            1. Platform Operator & Legal Identity
          </h2>
          <p>
            The Platform "Let"s Meet" (including its web application, mobile interfaces, and associated cloud services) is owned, managed, and operated by the platform operating entity (hereinafter referred to as <strong>"Let's Meet"</strong>, <strong>"Company"</strong>, <strong>"we"</strong>, <strong>"us"</strong>, or <strong>"our"</strong>). Let"s Meet operates as an intermediary as defined under Section 2(1)(w) of the Information Technology Act, 2000 ("IT Act").
          </p>
          <p style={{ marginTop: '10px' }}>
            Our registered offices, grievance redressal officers, and corporate communication channels are maintained in India and detailed in our <NavLink to="/grievance" style={{ color: 'var(--color-primary, #B8324F)' }}>Grievance Redressal section</NavLink>.
          </p>
        </section>

        {/* Section 2 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            2. Eligibility &amp; Strict 18+ Age Restriction
          </h2>
          <p>
            Let's Meet is exclusively designed for adults seeking professional networking, community meetups, social connections, and purposeful community discovery. You must satisfy all of the following statutory eligibility criteria:
          </p>
          <ul style={{ paddingLeft: '24px', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li>You are at least <strong>18 (eighteen) years of age</strong> as on the date of account registration. Minors are strictly prohibited from creating accounts, accessing profiles, or attending Let's Meet events.</li>
            <li>You have full legal capacity and competence to enter into a binding contract under the Indian Contract Act, 1872.</li>
            <li>You are not prohibited, disqualified, or legally barred from using internet platforms or community networking services under any applicable laws of India or any other jurisdiction.</li>
            <li>You have never been convicted of, or formally charged with, any criminal offence involving violence, sexual assault, harassment, fraud, financial swindling, or moral turpitude.</li>
            <li>You have not previously had an Let's Meet account permanently suspended or terminated for violating community standards.</li>
          </ul>
        </section>

        {/* Section 3 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            3. Account Registration &amp; Profile Truthfulness
          </h2>
          <p>
            To use the Platform, you must apply for membership by completing our onboarding questionnaire and profile registration. You agree to:
          </p>
          <ul style={{ paddingLeft: '24px', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li>Provide authentic, accurate, and current information regarding your identity, age, city, profession, and networking interests.</li>
            <li>Upload genuine, recent photographs that depict only you. Impersonating any other individual, using celebrity photos, AI-synthesized deepfakes, stock photography, or unauthorized pictures of third parties is strictly prohibited.</li>
            <li>Maintain and promptly update your profile details to ensure they remain truthful and reflective of your professional background and location.</li>
          </ul>
        </section>

        {/* Section 4 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            4. Account Security &amp; Credentials
          </h2>
          <p>
            You are exclusively responsible for maintaining the confidentiality of your login credentials (email and password) and any session authentication tokens. You agree to:
          </p>
          <ul style={{ paddingLeft: '24px', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li>Never disclose your account password or one-time verification passcode (OTP) to any other person, including anyone claiming to represent Let's Meet customer support.</li>
            <li>Immediately notify Let's Meet of any suspected unauthorized access, breach of security, or compromised credentials.</li>
            <li>Accept sole responsibility for all activities, messages, bookings, and payments executed through your account prior to formal notification of account compromise.</li>
          </ul>
        </section>

        {/* Section 5 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            5. Code of Conduct &amp; Prohibited Content (IT Rules 2021)
          </h2>
          <p>
            In compliance with Rule 3(1)(b) of the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021, you agree that you shall NOT host, display, upload, modify, publish, transmit, store, update, or share any information that:
          </p>
          <ul style={{ paddingLeft: '24px', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li>Belongs to another person and to which you do not have any right;</li>
            <li>Is obscene, pornographic, paedophilic, invasive of another's privacy, insulting or harassing on the basis of gender, racially or ethnically objectionable, or promotes money laundering or gambling;</li>
            <li>Is harmful to children in any manner;</li>
            <li>Infringes any patent, trademark, copyright, or other proprietary rights;</li>
            <li>Deceives or misleads the addressee about the origin of the message or knowingly communicates any misinformation;</li>
            <li>Impersonates another person;</li>
            <li>Threatens the unity, integrity, defence, security, or sovereignty of India, friendly relations with foreign states, or public order;</li>
            <li>Contains software viruses or any other computer code designed to interrupt, destroy, or limit the functionality of any computer resource;</li>
            <li>Solicits commercial prostitution, escorts, financial loans, or involves deceptive financial scams, crypto schemes, or begging;</li>
            <li>Contains non-consensual sexual material, nudity, or attempts blackmail, sextortion, or stalking.</li>
          </ul>
        </section>

        {/* Section 6 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            6. Reporting, Blocking, Suspension &amp; Moderation
          </h2>
          <p>
            Let's Meet maintains in-app reporting and discreet blocking mechanisms to safeguard members.
          </p>
          <ul style={{ paddingLeft: '24px', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li><strong>Immediate User Block:</strong> You may instantly block any user. A blocked user is immediately prevented from viewing your profile or interacting with you.</li>
            <li><strong>Moderation Action:</strong> When a report is submitted, our Trust &amp; Safety team investigates profile activity and safety flags. We reserve the statutory right to warn, temporarily suspend, or permanently terminate accounts found violating these Terms without prior notice.</li>
            <li><strong>Appeals:</strong> If you believe your account was suspended in error, you may file a formal grievance via our <NavLink to="/grievance" style={{ color: 'var(--color-primary, #B8324F)' }}>Grievance Redressal Portal</NavLink>.</li>
          </ul>
        </section>

        {/* Section 7 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            7. Community Memberships, Event Passes &amp; Uniform Pricing
          </h2>
          <p>
            Let's Meet offers transparent, standardized pricing across all members without gender subsidies or differential rates:
          </p>
          <ul style={{ paddingLeft: '24px', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li><strong>Let's Meet Pro Pass:</strong> ₹499.00 / month (or ₹4,990.00 / year) — Provides all-access event ticketing, member directory browsing, priority reservations, and workshop participation.</li>
            <li><strong>Event Ticket Passes:</strong> Individually priced per meetup (e.g. Free, Early Bird ₹499.00, Standard ₹799.00) as indicated clearly on event detail pages.</li>
            <li><strong>Taxes Included:</strong> All prices are in Indian Rupees (INR) and include applicable statutory GST (18%). No hidden convenience fees or surcharge debits.</li>
            <li><strong>No Automatic Recurring Debits Without Mandate:</strong> Subscriptions operate on a fixed pre-paid term and do not renew automatically without explicit RBI e-mandate registration.</li>
            <li><strong>Cancellation &amp; Refunds:</strong> All purchases are governed by our <NavLink to="/refund-policy" style={{ color: 'var(--color-primary, #B8324F)', fontWeight: '600' }}>Payment &amp; Refund Policy</NavLink>.</li>
          </ul>
        </section>

        {/* Section 8 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            8. Payment Processing via Authorized Gateways (PhonePe &amp; UPI)
          </h2>
          <p>
            All electronic payment transactions on Let's Meet are processed securely through RBI-authorized payment aggregators and payment gateways including <strong>PhonePe</strong> and verified UPI networks.
          </p>
          <ul style={{ paddingLeft: '24px', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li>Let's Meet does not store or process your sensitive debit/credit card numbers, CVVs, UPI PINs, or net banking credentials. All transactions adhere strictly to PCI-DSS Level 1 compliance.</li>
            <li>Entitlements and admission QR passes activate immediately upon cryptographic confirmation of payment from our authorized payment gateway.</li>
            <li>In the event of network timeouts or delayed confirmations, transactions can be reconciled using the payment reference ID or UPI UTR number via our coordinator.</li>
          </ul>
        </section>

        {/* Section 9 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            9. Admin-Managed Meetups, Admission &amp; QR Passes
          </h2>
          <p>
            Let's Meet curates and hosts verified community events ("Meetups") across defined categories (City Explorer, Common Interest, Business &amp; Networking, Social &amp; Community, Learning &amp; Skill).
          </p>
          <ul style={{ paddingLeft: '24px', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li><strong>Admin Curation:</strong> All public meetups are exclusively created, verified, and administered by Let's Meet. Individual members cannot publish unverified public commercial events.</li>
            <li><strong>Digital QR Admission:</strong> Each confirmed ticket generates a unique, cryptographically verifiable QR admission pass. Each QR code is single-entry only; duplicate scans are automatically rejected.</li>
            <li><strong>Right of Admission Reserved:</strong> Event organizers reserve the right to verify attendee credentials and refuse entry or remove individuals who display intoxicated, disrespectful, or harassing behavior.</li>
            <li><strong>Event Policies:</strong> Complete booking, postponement, and ticket cancellation terms are governed by our <NavLink to="/ticket-policy" style={{ color: 'var(--color-primary, #B8324F)', fontWeight: '600' }}>Meetups &amp; Ticket Policy</NavLink>.</li>
          </ul>
        </section>

        {/* Section 10 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            10. Offline Meeting Safety &amp; Limitations of Verification
          </h2>
          <p>
            While Let's Meet implements community screening, photo verification, and moderation tools, <strong>we do not conduct background criminal investigations or guarantee the character, integrity, or physical safety of any member.</strong>
          </p>
          <div style={{
            margin: '14px 0',
            padding: '16px',
            backgroundColor: 'var(--color-warning-soft, #FFF8E6)',
            border: '1px solid var(--color-warning-border, #FCE1A6)',
            borderRadius: 'var(--radius-md, 8px)',
            fontSize: '13px',
            lineHeight: 1.6,
          }}>
            <strong>Safety Advisory:</strong> You are solely responsible for your interactions with other members, both online and offline. When meeting in person, always meet in well-lit public places, arrange your own transportation, inform a friend or family member of your whereabouts, and never transfer money or share financial account details with anyone you meet online.
          </div>
        </section>

        {/* Section 11 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            11. Intellectual Property &amp; Content License
          </h2>
          <p>
            You retain copyright and ownership of any profile text, reflections, and photographs you upload. However, by posting content on Let's Meet, you grant us a non-exclusive, royalty-free, worldwide license to host, display, adapt, and process such content solely for operating, promoting, and maintaining the Platform.
          </p>
          <p style={{ marginTop: '10px' }}>
            All trademarks, logos, visual graphics, algorithms, UI designs, code, and compilations of Let's Meet are the exclusive intellectual property of the Company and protected under Indian and international copyright and trademark laws.
          </p>
        </section>

        {/* Section 12 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            12. Reasonable Security &amp; Limitation of Liability
          </h2>
          <p>
            Let's Meet implements reasonable security practices and procedures in compliance with Section 43A of the Information Technology Act, 2000, and the SPDI Rules. However, to the maximum extent permitted under applicable law:
          </p>
          <ul style={{ paddingLeft: '24px', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li>The Platform is provided on an "as is" and "as available" basis without warranties of uninterrupted, bug-free, or fully secure operation.</li>
            <li>Let's Meet shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including loss of profits, emotional distress, or damage arising from offline conduct of other members.</li>
            <li>Our aggregate liability for any claims arising out of or related to these Terms shall not exceed the amount actually paid by you to Let's Meet in the preceding six (6) months, or INR 1,000, whichever is greater.</li>
            <li>Nothing in these Terms limits or excludes any mandatory consumer rights that cannot be waived under the Consumer Protection Act, 2019.</li>
          </ul>
        </section>

        {/* Section 13 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            13. Account Deletion &amp; Lawful Retention of Records
          </h2>
          <p>
            You may request account deletion at any time directly through your <NavLink to="/settings" style={{ color: 'var(--color-primary, #B8324F)' }}>Account Settings</NavLink> or via our <NavLink to="/account-deletion" style={{ color: 'var(--color-primary, #B8324F)' }}>Data Rights Portal</NavLink>.
          </p>
          <p style={{ marginTop: '10px' }}>
            Upon verified account deletion, your profile is permanently deactivated. Certain transactional, tax invoice, and fraud-audit records are retained strictly as required by applicable Indian tax laws (e.g. CGST Act) and prevention of money laundering regulations.
          </p>
        </section>

        {/* Section 14 */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            14. Amendments to Terms
          </h2>
          <p>
            We may update these Terms periodically to reflect changes in legal statutes, technological features, or business operations. In the event of material revisions affecting your rights, we will provide prominent notice via in-app banner or registered email. Continued use of the Platform after the effective date of updated Terms constitutes your affirmative acceptance.
          </p>
        </section>

        {/* Section 15: Governing Law & Official Contact Details */}
        <section>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--color-primary, #B8324F)', marginBottom: '12px' }}>
            15. Governing Law, Jurisdiction &amp; Official Contact Information
          </h2>
          <p>
            These Terms shall be governed by, interpreted, and construed exclusively in accordance with the <strong>laws of the Republic of India</strong>. Any legal disputes, claims, or proceedings arising out of or in connection with these Terms shall be subject to the exclusive jurisdiction of the competent courts of law in <strong>Mumbai, Maharashtra, India</strong>.
          </p>
          
          {/* Official Officer Disclosure Box */}
          <div style={{
            marginTop: '16px',
            padding: '18px 20px',
            borderRadius: 'var(--radius-lg, 12px)',
            backgroundColor: '#F9FAFB',
            border: '1.5px solid #E5E7EB',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}>
            <div style={{ fontSize: '15px', fontWeight: '700', color: '#111827' }}>
              Statutory Grievance, Ticketing &amp; Compliance Officer Details (IT Rules 2021)
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '10px', fontSize: '13.5px', color: '#374151' }}>
              <div>
                <span style={{ color: '#6B7280' }}>Officer Name: </span>
                <strong style={{ color: '#111827' }}>Shwetlana Hanumant Wavare</strong>
              </div>
              <div>
                <span style={{ color: '#6B7280' }}>Designation: </span>
                <strong>Chief Compliance, Grievance &amp; Ticketing Officer</strong>
              </div>
              <div>
                <span style={{ color: '#6B7280' }}>Contact Number: </span>
                <a href="tel:+917710836333" style={{ color: 'var(--color-primary, #B8324F)', fontWeight: '700', textDecoration: 'none' }}>
                  +91 77108 36333
                </a>
              </div>
              <div>
                <span style={{ color: '#6B7280' }}>Official Grievance Email: </span>
                <a href="mailto:grievance@letsmeet.in" style={{ color: 'var(--color-primary, #B8324F)', fontWeight: '600' }}>
                  grievance@letsmeet.in
                </a>
              </div>
              <div>
                <span style={{ color: '#6B7280' }}>Customer Support: </span>
                <a href="mailto:support@letsmeet.in" style={{ color: 'var(--color-primary, #B8324F)', fontWeight: '600' }}>
                  support@letsmeet.in
                </a>
              </div>
              <div>
                <span style={{ color: '#6B7280' }}>Jurisdiction &amp; Location: </span>
                <strong>Mumbai, Maharashtra, India</strong>
              </div>
            </div>
          </div>
        </section>
      </div>
    </LegalLayout>
  );
};

export default TermsPage;
