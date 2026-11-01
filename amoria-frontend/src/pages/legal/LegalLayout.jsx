import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  FileText,
  Shield,
  CreditCard,
  Ticket,
  HeartHandshake,
  AlertCircle,
  Trash2,
  Printer,
  ArrowLeft,
  Scale,
  Sparkles,
  ExternalLink,
  ChevronRight,
  Info
} from 'lucide-react';
import { legalApi } from '../../api';

export const LEGAL_TABS = [
  { path: '/terms', label: 'Terms & Conditions', icon: FileText, tag: 'Contractual' },
  { path: '/privacy', label: 'Privacy Policy', icon: Shield, tag: 'DPDP 2023' },
  { path: '/refund-policy', label: 'Refund & Payments', icon: CreditCard, tag: 'Commercial' },
  { path: '/ticket-policy', label: 'Meetups & Tickets', icon: Ticket, tag: 'Events' },
  { path: '/community-guidelines', label: 'Community Guidelines', icon: HeartHandshake, tag: 'Safety' },
  { path: '/grievance', label: 'Grievance Redressal', icon: AlertCircle, tag: 'IT Rules 2021' },
  { path: '/account-deletion', label: 'Data Rights & Erasure', icon: Trash2, tag: 'Section 12' },
];

export const LegalLayout = ({ children, title, subtitle, badgeText = 'Statutory Notice', effectiveDate = 'October 2026' }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [metadata, setMetadata] = useState(null);

  useEffect(() => {
    let mounted = true;
    legalApi.getMetadata()
      .then((res) => {
        if (mounted && res && res.success && res.data) {
          setMetadata(res.data);
        }
      })
      .catch(() => {});
    return () => { mounted = false; };
  }, []);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: 'var(--color-canvas, #FAF9F5)',
      color: 'var(--color-text-primary, #1C2024)',
      fontFamily: 'var(--font-family-body, Inter, sans-serif)',
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* Top Navbar */}
      <header style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--color-border, #E8E5DD)',
        boxShadow: 'var(--shadow-subtle, 0 1px 3px rgba(0,0,0,0.05))',
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '14px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
        }}>
          {/* Brand & Back */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <button
              onClick={() => navigate(-1)}
              aria-label="Back"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '36px',
                height: '36px',
                borderRadius: 'var(--radius-full, 9999px)',
                backgroundColor: 'var(--color-surface, #FFFFFF)',
                border: '1px solid var(--color-border, #E8E5DD)',
                color: 'var(--color-text-secondary, #525B6A)',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              <ArrowLeft size={18} />
            </button>

            <NavLink to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{
                fontFamily: 'var(--font-family-brand, Poppins, sans-serif)',
                fontSize: '22px',
                fontWeight: '700',
                color: 'var(--color-text-primary, #1C2024)',
                letterSpacing: '-0.02em',
              }}>
                Let's Meet<span style={{ color: 'var(--color-primary, #B8324F)' }}>.</span>
              </span>
              <span style={{
                fontSize: '11px',
                fontWeight: '700',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                padding: '3px 8px',
                borderRadius: 'var(--radius-full, 9999px)',
                backgroundColor: 'var(--color-primary-soft, #FDF2F4)',
                color: 'var(--color-primary, #B8324F)',
                border: '1px solid var(--color-primary-border, rgba(184,50,79,0.2))',
              }}>
                Legal Centre
              </span>
            </NavLink>
          </div>

          {/* Action Tools */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <NavLink
              to="/legal"
              style={{
                fontSize: '13px',
                fontWeight: '600',
                color: 'var(--color-text-secondary, #525B6A)',
                textDecoration: 'none',
                padding: '8px 14px',
                borderRadius: 'var(--radius-md, 8px)',
                backgroundColor: 'var(--color-surface-subtle, #F8F6F2)',
                border: '1px solid var(--color-border, #E8E5DD)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Scale size={15} />
              <span>All Policies</span>
            </NavLink>

            <button
              onClick={handlePrint}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 14px',
                borderRadius: 'var(--radius-md, 8px)',
                backgroundColor: 'var(--color-surface, #FFFFFF)',
                border: '1px solid var(--color-border, #E8E5DD)',
                color: 'var(--color-text-secondary, #525B6A)',
                fontSize: '13px',
                fontWeight: '600',
                cursor: 'pointer',
              }}
              title="Print document or save as PDF"
            >
              <Printer size={15} />
              <span className="print-label">Print / PDF</span>
            </button>
          </div>
        </div>

        {/* Scrollable Policy Navigation Bar */}
        <div style={{
          borderTop: '1px solid var(--color-border-subtle, #F0EDE6)',
          backgroundColor: '#FFFFFF',
          overflowX: 'auto',
          WebkitOverflowScrolling: 'touch',
        }}>
          <div style={{
            maxWidth: '1200px',
            margin: '0 auto',
            padding: '4px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            minWidth: 'max-content',
          }}>
            {LEGAL_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = location.pathname === tab.path;
              return (
                <NavLink
                  key={tab.path}
                  to={tab.path}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 14px',
                    borderRadius: 'var(--radius-full, 9999px)',
                    fontSize: '13px',
                    fontWeight: isActive ? '700' : '500',
                    textDecoration: 'none',
                    color: isActive ? 'var(--color-primary, #B8324F)' : 'var(--color-text-secondary, #525B6A)',
                    backgroundColor: isActive ? 'var(--color-primary-soft, #FDF2F4)' : 'transparent',
                    border: isActive ? '1px solid var(--color-primary-border, rgba(184,50,79,0.25))' : '1px solid transparent',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <Icon size={14} />
                  <span>{tab.label}</span>
                </NavLink>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main style={{ flex: 1, maxWidth: '1000px', width: '100%', margin: '0 auto', padding: '36px 20px 60px' }}>
        {/* Document Header Banner */}
        <div style={{
          backgroundColor: 'var(--color-surface, #FFFFFF)',
          borderRadius: 'var(--radius-xl, 16px)',
          border: '1px solid var(--color-border, #E8E5DD)',
          padding: '32px 28px',
          marginBottom: '28px',
          boxShadow: 'var(--shadow-card, 0 2px 8px rgba(0,0,0,0.04))',
          position: 'relative',
          overflow: 'hidden',
        }}>
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '4px',
            background: 'var(--gradient-romantic, linear-gradient(135deg, #B8324F 0%, #D84A6E 100%))',
          }} />

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 12px',
              borderRadius: 'var(--radius-full, 9999px)',
              backgroundColor: 'var(--color-accent-gold-soft, #FAF7EF)',
              color: 'var(--color-accent-gold-text, #8A6822)',
              border: '1px solid var(--color-accent-gold-border, #E8DCC2)',
              fontSize: '12px',
              fontWeight: '700',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
            }}>
              <Sparkles size={13} />
              {badgeText}
            </span>

            <span style={{ fontSize: '13px', color: 'var(--color-text-tertiary, #7D8796)' }}>
              Effective Version: <strong>v{metadata?.policyVersion || '2026.1'}</strong> • Last Updated: <strong>{effectiveDate}</strong>
            </span>
          </div>

          <h1 style={{
            fontFamily: 'var(--font-family-brand, Poppins, sans-serif)',
            fontSize: '30px',
            fontWeight: '700',
            color: 'var(--color-text-primary, #1C2024)',
            lineHeight: 1.25,
            marginBottom: '8px',
            letterSpacing: '-0.02em',
          }}>
            {title}
          </h1>

          {subtitle && (
            <p style={{
              fontSize: '15px',
              color: 'var(--color-text-secondary, #525B6A)',
              lineHeight: 1.6,
              maxWidth: '820px',
            }}>
              {subtitle}
            </p>
          )}

          {/* Statutory Operator & Compliance Metadata Notice */}
          <div style={{
            marginTop: '20px',
            paddingTop: '16px',
            borderTop: '1px solid var(--color-border-subtle, #F0EDE6)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '16px',
            fontSize: '12px',
            color: 'var(--color-text-secondary, #525B6A)',
          }}>
            <div>
              <strong>Platform Operator:</strong> {metadata?.operatorLegalName || "Let's Meet Technologies Private Limited"}
            </div>
            <div>•</div>
            <div>
              <strong>Officer:</strong> {metadata?.grievanceOfficerName || "Shwetlana Hanumant Wavare"} (<a href="tel:+917710836333" style={{ color: 'var(--color-primary, #B8324F)', textDecoration: 'none', fontWeight: '600' }}>+91 77108 36333</a>)
            </div>
            <div>•</div>
            <div>
              <strong>Jurisdiction:</strong> {metadata?.governingState || 'Mumbai, Maharashtra'}, India
            </div>
            <div>•</div>
            <div>
              <strong>Grievance Email:</strong> <a href={`mailto:${metadata?.grievanceOfficerEmail || 'grievance@letsmeet.in'}`} style={{ color: 'var(--color-primary, #B8324F)', textDecoration: 'none', fontWeight: '600' }}>{metadata?.grievanceOfficerEmail || 'grievance@letsmeet.in'}</a>
            </div>
          </div>
        </div>

        {/* Content Container */}
        <div className="legal-article-content" style={{
          backgroundColor: 'var(--color-surface, #FFFFFF)',
          borderRadius: 'var(--radius-xl, 16px)',
          border: '1px solid var(--color-border, #E8E5DD)',
          padding: '40px 36px',
          boxShadow: 'var(--shadow-card, 0 2px 8px rgba(0,0,0,0.04))',
          lineHeight: 1.75,
          fontSize: '15px',
        }}>
          {children}
        </div>

        {/* Legal Disclaimer Box */}
        <div style={{
          marginTop: '28px',
          padding: '20px',
          borderRadius: 'var(--radius-lg, 12px)',
          backgroundColor: 'var(--color-surface-subtle, #F8F6F2)',
          border: '1px solid var(--color-border, #E8E5DD)',
          display: 'flex',
          gap: '14px',
          alignItems: 'flex-start',
        }}>
          <Info size={20} style={{ color: 'var(--color-text-tertiary, #7D8796)', flexShrink: 0, marginTop: '2px' }} />
          <div style={{ fontSize: '13px', color: 'var(--color-text-secondary, #525B6A)', lineHeight: 1.6 }}>
            <strong>Legal Counsel Notice:</strong> This policy document is published for consumer transparency and regulatory alignment under Indian digital laws, including the Information Technology Act, 2000, Information Technology (Intermediary Guidelines) Rules, 2021, and the Digital Personal Data Protection Act, 2023. These terms represent operational implementation subject to final review and adoption by qualified Indian legal counsel.
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer style={{
        backgroundColor: '#FFFFFF',
        borderTop: '1px solid var(--color-border, #E8E5DD)',
        padding: '32px 20px',
        textAlign: 'center',
        fontSize: '13px',
        color: 'var(--color-text-secondary, #525B6A)',
      }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '14px', alignItems: 'center' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '16px' }}>
            {LEGAL_TABS.map((tab) => (
              <NavLink key={tab.path} to={tab.path} style={{ color: 'var(--color-text-secondary, #525B6A)', textDecoration: 'none', fontWeight: '500' }}>
                {tab.label}
              </NavLink>
            ))}
          </div>
          <p style={{ margin: 0, color: 'var(--color-text-muted, #9BA4B2)', fontSize: '12px' }}>
            © {new Date().getFullYear()} {metadata?.operatorLegalName || "Let's Meet Technologies"}. All rights reserved. Registered under the laws of the Republic of India.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LegalLayout;
