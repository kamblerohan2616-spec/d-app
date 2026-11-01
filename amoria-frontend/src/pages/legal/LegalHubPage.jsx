import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import LegalLayout from './LegalLayout';
import { legalApi } from '../../api';
import {
  FileText,
  Shield,
  CreditCard,
  Ticket,
  HeartHandshake,
  AlertCircle,
  Trash2,
  Scale,
  Sparkles,
  ChevronRight,
  ShieldCheck,
  Building,
  Mail
} from 'lucide-react';

const POLICY_CARDS = [
  {
    path: '/terms',
    title: 'Terms & Conditions of Service',
    description: 'The contractual terms governing eligibility, member accounts, community meetups, uniform pricing, platform conduct, and liability limitations.',
    icon: FileText,
    badge: 'Contractual',
    highlight: 'Strict 18+ eligibility & verified accounts',
  },
  {
    path: '/privacy',
    title: 'Privacy Policy & Data Notice',
    description: 'Our data fiduciary practices under the DPDP Act 2023. Transparent disclosures on account credentials, event passes, and statutory data principal rights.',
    icon: Shield,
    badge: 'DPDP Act 2023',
    highlight: 'Data minimization & no third-party data brokers',
  },
  {
    path: '/refund-policy',
    title: 'Payment, Membership & Refund Policy',
    description: 'Transparent commercial terms for memberships (₹499/mo), event passes, PhonePe & UPI integration, duplicate debits, and verified refund timelines.',
    icon: CreditCard,
    badge: 'Commercial',
    highlight: 'GST disclosure & 5-7 day bank refunds',
  },
  {
    path: '/ticket-policy',
    title: 'Meetups & Ticket Policy',
    description: 'Operational guidelines for our 5 admin-curated event categories, dynamic single-use QR admission passes, anti-scalping, and cancellation windows.',
    icon: Ticket,
    badge: 'Events',
    highlight: '24-hour pre-event cancellation refunds',
  },
  {
    path: '/community-guidelines',
    title: 'Community Guidelines & Safety Policy',
    description: 'Non-negotiable conduct rules, zero-tolerance policies for harassment, financial scams, or explicit content, plus national Indian emergency helplines.',
    icon: HeartHandshake,
    badge: 'Safety',
    highlight: 'Zero-tolerance & 24/7 moderation review',
  },
  {
    path: '/grievance',
    title: 'Statutory Grievance Redressal Portal',
    description: 'Appointed Grievance Officer details under IT Rules 2021 Rule 3(2) with 24-hour acknowledgement and 15-day resolution SLAs.',
    icon: AlertCircle,
    badge: 'IT Rules 2021',
    highlight: 'Interactive ticket filing with unique ID',
  },
  {
    path: '/account-deletion',
    title: 'Data Principal Rights & Account Erasure',
    description: 'Exercise statutory rights under Section 12 of the DPDP Act 2023 to rectify data, withdraw consent, or request permanent account erasure.',
    icon: Trash2,
    badge: 'DPDP Sec 12',
    highlight: 'Instant self-serve settings link',
  },
];

export const LegalHubPage = () => {
  const [metadata, setMetadata] = useState(null);

  useEffect(() => {
    legalApi.getMetadata()
      .then((res) => {
        if (res && res.success && res.data) {
          setMetadata(res.data);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <LegalLayout
      title="Let's Meet Legal & Compliance Centre"
      subtitle="Complete, transparent regulatory documentation, commercial policies, uniform pricing, and consumer safeguards governing the Let's Meet community platform."
      badgeText="Legal Architecture"
      effectiveDate="October 2026"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        {/* Intro Overview */}
        <div style={{
          padding: '20px 24px',
          borderRadius: 'var(--radius-lg, 12px)',
          backgroundColor: 'var(--color-surface-subtle, #F8F6F2)',
          border: '1px solid var(--color-border, #E8E5DD)',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
        }}>
          <h3 style={{ fontSize: '17px', fontWeight: '700', color: 'var(--color-text-primary)', margin: 0 }}>
            Governing Legal Framework
          </h3>
          <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: 1.6, margin: 0 }}>
            Let's Meet is designed and operated in adherence to the laws of the Republic of India, specifically the <strong>Information Technology Act, 2000</strong>, the <strong>Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021</strong>, the <strong>Digital Personal Data Protection Act, 2023</strong>, and the <strong>Consumer Protection (E-Commerce) Rules, 2020</strong>.
          </p>
        </div>

        {/* Policy Cards Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '20px',
        }}>
          {POLICY_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <NavLink
                key={card.path}
                to={card.path}
                style={{
                  textDecoration: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  padding: '24px 20px',
                  borderRadius: 'var(--radius-xl, 16px)',
                  backgroundColor: '#FFFFFF',
                  border: '1.5px solid var(--color-border, #E8E5DD)',
                  boxShadow: 'var(--shadow-card, 0 2px 8px rgba(0,0,0,0.04))',
                  transition: 'all 0.2s ease',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                    <div style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: 'var(--radius-lg, 12px)',
                      backgroundColor: 'var(--color-primary-soft, #FDF2F4)',
                      color: 'var(--color-primary, #B8324F)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      <Icon size={20} />
                    </div>

                    <span style={{
                      fontSize: '11px',
                      fontWeight: '700',
                      textTransform: 'uppercase',
                      padding: '3px 8px',
                      borderRadius: 'var(--radius-full, 9999px)',
                      backgroundColor: 'var(--color-surface-subtle, #F8F6F2)',
                      color: 'var(--color-text-secondary, #525B6A)',
                      border: '1px solid var(--color-border, #E8E5DD)',
                    }}>
                      {card.badge}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '17px', fontWeight: '700', color: 'var(--color-text-primary, #1C2024)', marginBottom: '8px' }}>
                    {card.title}
                  </h3>

                  <p style={{ fontSize: '13px', color: 'var(--color-text-secondary, #525B6A)', lineHeight: 1.5, marginBottom: '16px' }}>
                    {card.description}
                  </p>
                </div>

                <div style={{
                  paddingTop: '12px',
                  borderTop: '1px solid var(--color-border-subtle, #F0EDE6)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: '12px',
                }}>
                  <span style={{ color: 'var(--color-text-tertiary, #7D8796)', fontWeight: '500' }}>
                    {card.highlight}
                  </span>
                  <span style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    color: 'var(--color-primary, #B8324F)',
                    fontWeight: '700',
                  }}>
                    Read Policy <ChevronRight size={14} />
                  </span>
                </div>
              </NavLink>
            );
          })}
        </div>

        {/* Corporate Summary Box */}
        <div style={{
          padding: '24px',
          borderRadius: 'var(--radius-xl, 16px)',
          backgroundColor: '#FFFFFF',
          border: '1px solid var(--color-border, #E8E5DD)',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '24px',
          justifyContent: 'space-between',
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <Building size={16} style={{ color: 'var(--color-primary)' }} />
              <strong style={{ fontSize: '14px', color: 'var(--color-text-primary)' }}>Platform Operator:</strong>
            </div>
            <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
              {metadata?.operatorLegalName || "Let's Meet Technologies Private Limited"}<br />
              {metadata?.registeredAddress || 'B-402, Spectrum Tower, Mindspace, Malad West, Mumbai, Maharashtra 400064, India'}
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <Mail size={16} style={{ color: 'var(--color-primary)' }} />
              <strong style={{ fontSize: '14px', color: 'var(--color-text-primary)' }}>Compliance &amp; Support Contacts:</strong>
            </div>
            <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
              Compliance Officer: <strong>Shwetlana Hanumant Wavare</strong><br />
              Direct Phone: <a href="tel:+917710836333" style={{ color: 'var(--color-primary)', textDecoration: 'none', fontWeight: '600' }}>+91 77108 36333</a><br />
              Grievance Email: <strong>{metadata?.grievanceOfficerEmail || 'grievance@letsmeet.in'}</strong><br />
              Customer Support: <strong>{metadata?.supportEmail || 'support@letsmeet.in'}</strong>
            </div>
          </div>
        </div>
      </div>
    </LegalLayout>
  );
};

export default LegalHubPage;
