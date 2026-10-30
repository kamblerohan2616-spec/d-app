import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Briefcase,
  Users,
  ShieldCheck,
  Sparkles,
  Lock,
  ArrowRight,
  Calendar,
  Globe,
  Check,
  MapPin,
  ShieldAlert,
  EyeOff,
  Menu,
  X,
  MessageSquare,
  Network,
  Rocket,
  Shield,
} from 'lucide-react';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';
import { useTranslation } from '../i18n/LanguageContext';
import './LandingPage.css';

export const LandingPage = () => {
  const { t, language, setLanguage, availableLanguages } = useTranslation();
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const languageLabels = {
    en: 'English',
    hi: 'हिंदी',
    mr: 'मराठी',
  };

  // Close mobile drawer on resize to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768 && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [mobileMenuOpen]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  return (
    <div className="landing-shell">
      {/* 1. Top Header */}
      <header className="landing-header glass-header">
        <div className="landing-header-inner">
          {/* Brand Logo */}
          <NavLink to="/" className="landing-logo" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
            <img src="/favicon.svg" alt="Let's Meet" style={{ height: '36px', width: '36px' }} />
            <span
              className="landing-logo-text"
              style={{
                fontWeight: '800',
                fontSize: '1.35rem',
                background: 'linear-gradient(135deg, #FF6B35, #FF3CAC, #8B5CF6)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Let's Meet
            </span>
          </NavLink>

          {/* Desktop Navigation CTAs & Language Selector */}
          <div className="landing-header-desktop-actions">
            <a
              href="#how-it-works"
              style={{
                fontSize: '13.5px',
                fontWeight: '600',
                color: 'var(--color-text-secondary)',
                textDecoration: 'none',
                padding: '6px 12px',
                borderRadius: 'var(--radius-full)',
                transition: 'color var(--transition-fast)',
              }}
            >
              {t('landing.ctaHowItWorks', 'How It Works')}
            </a>

            {/* Desktop Language Selector Dropdown */}
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => setLangMenuOpen(!langMenuOpen)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: 'var(--color-surface)',
                  border: '1.5px solid var(--color-border)',
                  color: 'var(--color-text-primary)',
                  fontSize: '12.5px',
                  fontFamily: 'var(--font-family-brand)',
                  fontWeight: '600',
                  cursor: 'pointer',
                  height: '38px',
                }}
              >
                <Globe size={15} color="var(--color-primary)" />
                <span>{languageLabels[language] || 'English'}</span>
              </button>

              {langMenuOpen && (
                <>
                  <div
                    style={{ position: 'fixed', inset: 0, zIndex: 'var(--z-dropdown)' }}
                    onClick={() => setLangMenuOpen(false)}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: 'calc(100% + 6px)',
                      backgroundColor: '#FFFFFF',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--color-border)',
                      boxShadow: 'var(--shadow-float)',
                      width: '150px',
                      padding: '6px',
                      zIndex: 'var(--z-dropdown)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '2px',
                    }}
                  >
                    {availableLanguages.map((langKey) => (
                      <button
                        key={langKey}
                        type="button"
                        onClick={() => {
                          setLanguage(langKey);
                          setLangMenuOpen(false);
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '7px 10px',
                          borderRadius: 'var(--radius-sm)',
                          border: 'none',
                          backgroundColor: language === langKey ? 'var(--color-primary-soft)' : 'transparent',
                          color: language === langKey ? 'var(--color-primary)' : 'var(--color-text-primary)',
                          fontSize: '13px',
                          fontWeight: language === langKey ? '600' : '400',
                          cursor: 'pointer',
                          textAlign: 'left',
                          width: '100%',
                        }}
                      >
                        <span>{languageLabels[langKey]}</span>
                        {language === langKey && <Check size={14} strokeWidth={2.5} />}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            <NavLink to="/login">
              <SecondaryButton size="sm">{t('landing.ctaSignIn', 'Sign In')}</SecondaryButton>
            </NavLink>
            <NavLink to="/meetups">
              <PrimaryButton size="sm">{t('landing.ctaSecondary', 'Explore Meetups')}</PrimaryButton>
            </NavLink>
          </div>

          {/* Mobile Header Actions (Sign In + Hamburger Toggle) */}
          <div className="landing-header-mobile-actions">
            <NavLink to="/login" className="landing-mobile-signin-btn">
              {t('landing.ctaSignIn', 'Sign In')}
            </NavLink>
            <button
              type="button"
              className="landing-mobile-menu-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Close Menu' : 'Open Menu'}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <>
            <div
              className="landing-mobile-drawer-overlay"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="landing-mobile-drawer">
              <div className="landing-drawer-badge">
                <Sparkles size={12} />
                <span>Professional Networking &amp; Community Platform</span>
              </div>

              {/* Primary Mobile CTAs */}
              <NavLink to="/meetups" onClick={() => setMobileMenuOpen(false)} style={{ textDecoration: 'none' }}>
                <PrimaryButton fullWidth size="lg" icon={ArrowRight}>
                  {t('landing.ctaSecondary', 'Explore Meetups')}
                </PrimaryButton>
              </NavLink>

              {/* Language Switcher Bar */}
              <div>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: '700',
                    color: 'var(--color-text-tertiary)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    display: 'block',
                    marginBottom: '6px',
                  }}
                >
                  Language
                </span>
                <div className="landing-drawer-lang-selector">
                  {availableLanguages.map((langKey) => (
                    <button
                      key={langKey}
                      type="button"
                      className={`landing-drawer-lang-btn ${language === langKey ? 'active' : ''}`}
                      onClick={() => setLanguage(langKey)}
                    >
                      {languageLabels[langKey]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Links */}
              <div className="landing-drawer-links">
                <NavLink
                  to="/login"
                  className="landing-drawer-link"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <span>{t('landing.ctaSignIn', 'Sign In')}</span>
                  <ArrowRight size={15} color="var(--color-text-tertiary)" />
                </NavLink>
                <NavLink
                  to="/meetups"
                  className="landing-drawer-link"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <span>{t('landing.ctaSecondary', 'Explore Meetups')}</span>
                  <ArrowRight size={15} color="var(--color-text-tertiary)" />
                </NavLink>
                <NavLink
                  to="/safety"
                  className="landing-drawer-link"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <span>Community Safety &amp; Standards</span>
                  <ArrowRight size={15} color="var(--color-text-tertiary)" />
                </NavLink>
              </div>
            </div>
          </>
        )}
      </header>

      {/* 2. Hero Section */}
      <section className="landing-hero-section">
        {/* Left Column: Headline & Actions */}
        <div className="landing-hero-left">
          <div className="landing-hero-badge">
            <Sparkles size={13} style={{ flexShrink: 0 }} />
            <span>{t('landing.heroBadge', 'CURATED IN-PERSON MEETUPS & EVENTS')}</span>
          </div>

          <h1 className="landing-hero-title">
            {t('landing.heroTitle', 'Discover Curated Meetups. Build Professional Connections. Attend In-Person Events.')}
          </h1>

          <p className="landing-hero-subtitle">
            {t(
              'landing.heroSubtitle',
              'Book verified digital admission passes for curated executive mixers, industry workshops, and community meetups in premier venues across India with transparent pricing.'
            )}
          </p>

          <div className="landing-hero-ctas">
            <NavLink to="/meetups">
              <PrimaryButton size="lg" icon={ArrowRight}>
                {t('landing.ctaPrimary', 'Explore Upcoming Meetups')}
              </PrimaryButton>
            </NavLink>
          </div>

          {/* Supporting line */}
          <div className="landing-supporting-line">
            <span>{t('landing.supportingLine', 'Verified In-Person Meetups · Industry Mixers · Digital QR Passes')}</span>
          </div>

          {/* Trust Badges */}
          <div className="landing-trust-badges">
            <span className="landing-trust-item">
              <ShieldCheck size={16} color="var(--color-accent-gold)" />
              <span>Official Dynamic QR Admission Passes</span>
            </span>
            <span className="landing-trust-item">
              <Lock size={16} color="var(--color-primary)" />
              <span>Secure PhonePe &amp; UPI Checkout</span>
            </span>
            <span className="landing-trust-item">
              <Briefcase size={16} color="var(--color-primary)" />
              <span>100% Verified Venues &amp; Organizers</span>
            </span>
          </div>
        </div>
      </section>

      {/* 3. Event Categories & Experience Section */}
      <section className="landing-pillars-section">
        <div className="landing-pillars-inner">
          <div className="landing-section-header">
            <h2 className="landing-section-title">
              {t('landing.discoveryTitle', 'Curated Meetup Categories & Community Experiences')}
            </h2>
            <p className="landing-section-subtitle">
              {t(
                'landing.discoverySubtitle',
                'Browse admin-managed in-person gatherings designed for industry networking, hands-on masterclasses, and common interest circles across major cities.'
              )}
            </p>
          </div>

          <div className="landing-pillars-grid">
            {/* Card 1: Business & Executive Mixers */}
            <div className="landing-pillar-card card-lift">
              <div
                className="landing-pillar-icon"
                style={{
                  backgroundColor: 'var(--color-primary-soft)',
                  color: 'var(--color-primary)',
                }}
              >
                <Briefcase size={22} />
              </div>
              <h3 className="landing-pillar-title">
                {t('landing.discoveryCard1Title', 'Business & Executive Mixers')}
              </h3>
              <p className="landing-pillar-desc">
                {t(
                  'landing.discoveryCard1Desc',
                  'Connect with verified entrepreneurs, corporate leaders, and founders across structured networking roundtables.'
                )}
              </p>
            </div>

            {/* Card 2: Learning & Skill Masterclasses */}
            <div className="landing-pillar-card card-lift">
              <div
                className="landing-pillar-icon"
                style={{
                  backgroundColor: 'var(--color-accent-gold-soft)',
                  color: 'var(--color-accent-gold-text)',
                }}
              >
                <Users size={22} />
              </div>
              <h3 className="landing-pillar-title">
                {t('landing.discoveryCard2Title', 'Learning & Skill Masterclasses')}
              </h3>
              <p className="landing-pillar-desc">
                {t(
                  'landing.discoveryCard2Desc',
                  'Attend interactive masterclasses, lifestyle seminars, and specialized skill development experiences with verified hosts.'
                )}
              </p>
            </div>

            {/* Card 3: City Explorer & Cultural Gatherings */}
            <div className="landing-pillar-card card-lift">
              <div
                className="landing-pillar-icon"
                style={{
                  backgroundColor: 'var(--color-success-soft)',
                  color: 'var(--color-success)',
                }}
              >
                <Network size={22} />
              </div>
              <h3 className="landing-pillar-title">
                {t('landing.discoveryCard3Title', 'City Explorer & Cultural Gatherings')}
              </h3>
              <p className="landing-pillar-desc">
                {t(
                  'landing.discoveryCard3Desc',
                  'Join curated architectural walks, culinary tastings, and relaxed community mixers in elegant public venues.'
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Journey Section: How Ticketing & Admission Works */}
      <section id="how-it-works" className="landing-journey-section">
        <div className="landing-journey-inner">
          <div className="landing-section-header">
            <h2 className="landing-section-title">
              {t('landing.journeyTitle', "How Let's Meet Ticketing & Admission Works")}
            </h2>
            <p className="landing-section-subtitle">
              {t(
                'landing.journeySubtitle',
                'Seamless event reservation, secure PhonePe payment processing, and single-use digital QR check-in.'
              )}
            </p>
          </div>

          <div className="landing-journey-grid">
            {/* Step 1 */}
            <div className="landing-journey-card">
              <div className="landing-journey-badge">01</div>
              <h3 className="landing-journey-title">
                {t('landing.journeyStep1Title', 'Select Your Meetup')}
              </h3>
              <p className="landing-journey-desc">
                {t(
                  'landing.journeyStep1Desc',
                  'Explore scheduled city gatherings with verified dates, agendas, and clear venue capacities.'
                )}
              </p>
            </div>

            {/* Step 2 */}
            <div className="landing-journey-card">
              <div className="landing-journey-badge">02</div>
              <h3 className="landing-journey-title">
                {t('landing.journeyStep2Title', 'Book with PhonePe & UPI')}
              </h3>
              <p className="landing-journey-desc">
                {t(
                  'landing.journeyStep2Desc',
                  'Transparent checkout in Indian Rupees (INR) with itemized GST invoices and non-recurring billing.'
                )}
              </p>
            </div>

            {/* Step 3 */}
            <div className="landing-journey-card">
              <div className="landing-journey-badge">03</div>
              <h3 className="landing-journey-title">
                {t('landing.journeyStep3Title', 'Receive Your QR Pass')}
              </h3>
              <p className="landing-journey-desc">
                {t(
                  'landing.journeyStep3Desc',
                  'Instantly receive your single-use verifiable digital QR pass stored securely in your My Tickets dashboard.'
                )}
              </p>
            </div>

            {/* Step 4 */}
            <div className="landing-journey-card">
              <div className="landing-journey-badge">04</div>
              <h3 className="landing-journey-title">
                {t('landing.journeyStep4Title', 'Attend with Concierge Check-In')}
              </h3>
              <p className="landing-journey-desc">
                {t(
                  'landing.journeyStep4Desc',
                  'Present your dynamic QR token at the event entrance for instant concierge scanning and verified entry.'
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Trust, Safety & Compliance Section */}
      <section className="landing-safety-section">
        <div className="landing-section-header">
          <h2 className="landing-section-title">
            {t('landing.trustTitle', 'Platform Safety, Legal Compliance & Consumer Protection')}
          </h2>
          <p className="landing-section-subtitle">
            {t(
              'landing.trustSubtitle',
              'Operated in strict adherence to Indian digital consumer protection, intermediary rules, and data fiduciary regulations.'
            )}
          </p>
        </div>

        <div className="landing-safety-grid">
          {/* Card 1: Right of Admission Reserved */}
          <div className="landing-safety-card card-lift">
            <ShieldCheck size={26} color="var(--color-accent-gold)" className="landing-safety-card-icon" />
            <h4 className="landing-safety-card-title">
              {t('landing.trustCard1Title', 'Right of Admission Reserved (ROAR)')}
            </h4>
            <p className="landing-safety-card-desc">
              {t(
                'landing.trustCard1Desc',
                'Admin-managed events enforce strict professional decorum, venue security, and zero-tolerance harassment policies.'
              )}
            </p>
          </div>

          {/* Card 2: DPDP Act 2023 Data Privacy */}
          <div className="landing-safety-card card-lift">
            <EyeOff size={26} color="var(--color-primary)" className="landing-safety-card-icon" />
            <h4 className="landing-safety-card-title">
              {t('landing.trustCard2Title', 'DPDP Act 2023 Data Privacy')}
            </h4>
            <p className="landing-safety-card-desc">
              {t(
                'landing.trustCard2Desc',
                'We uphold strict data minimization principles. We never sell personal data or scrape private phone contacts.'
              )}
            </p>
          </div>

          {/* Card 3: Secure PhonePe & UPI Gateway */}
          <div className="landing-safety-card card-lift">
            <Lock size={26} color="var(--color-primary)" className="landing-safety-card-icon" />
            <h4 className="landing-safety-card-title">
              {t('landing.trustCard3Title', 'Secure PhonePe & UPI Gateway')}
            </h4>
            <p className="landing-safety-card-desc">
              {t(
                'landing.trustCard3Desc',
                'All payments are processed via RBI-authorized payment aggregators with PCI-DSS Level 1 bank-grade encryption.'
              )}
            </p>
          </div>

          {/* Card 4: Fair Cancellation & 24h Refunds */}
          <div className="landing-safety-card card-lift">
            <Calendar size={26} color="var(--color-success)" className="landing-safety-card-icon" />
            <h4 className="landing-safety-card-title">
              {t('landing.trustCard4Title', 'Fair Cancellation & 24h Refunds')}
            </h4>
            <p className="landing-safety-card-desc">
              {t(
                'landing.trustCard4Desc',
                'Enjoy hassle-free 100% full refunds for event cancellations submitted at least 24 hours prior to scheduled start time.'
              )}
            </p>
          </div>
        </div>
      </section>

      {/* 6. CTA Bottom Banner */}
      <section className="landing-cta-banner-section">
        <div className="landing-cta-banner-inner">
          <h2 className="landing-cta-banner-title">
            {t('landing.ctaBannerTitle', 'Ready to Attend Your Next In-Person Meetup?')}
          </h2>
          <p className="landing-cta-banner-subtitle">
            {t(
              'landing.ctaBannerSubtitle',
              'Join verified professionals and community members for enriching networking events, workshops, and community experiences.'
            )}
          </p>
          <div className="landing-cta-banner-btn-wrap">
            <NavLink to="/meetups">
              <PrimaryButton size="lg" icon={ArrowRight}>
                {t('landing.ctaBannerBtn', 'Explore Upcoming Meetups')}
              </PrimaryButton>
            </NavLink>
          </div>
          <div className="landing-supporting-line" style={{ marginTop: '4px' }}>
            <span>{t('landing.ctaBannerSupporting', 'Verified Meetups · Secure PhonePe Checkout · Instant QR Passes')}</span>
          </div>
        </div>
      </section>

      {/* 7. Footer */}
      <footer className="landing-footer" style={{ borderTop: '1px solid var(--color-border)', backgroundColor: '#FFFFFF', padding: '56px 24px 32px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '40px' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '32px',
            }}
          >
            {/* Column 1: Brand & Identity */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <img src="/favicon.svg" alt="Let's Meet" style={{ height: '30px', width: '30px' }} />
                <span className="landing-footer-logo" style={{ fontSize: '24px', fontWeight: '800', fontFamily: 'var(--font-brand)' }}>
                  Let's Meet<span style={{ color: 'var(--color-primary)' }}>.</span>
                </span>
              </div>
              <p style={{ fontSize: '12.5px', fontWeight: '700', color: 'var(--color-primary)', textTransform: 'uppercase', letterSpacing: '0.04em', margin: 0 }}>
                Curated In-Person Meetups &amp; Professional Networking Events
              </p>
              <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: 1.6, margin: 0 }}>
                Book verified digital admission passes for curated executive mixers, industry workshops, and community meetups in premier venues across India with transparent pricing.
              </p>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '11px',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  color: 'var(--color-primary)',
                  backgroundColor: 'var(--color-primary-soft)',
                  padding: '4px 10px',
                  borderRadius: 'var(--radius-full)',
                  width: 'fit-content',
                  border: '1px solid var(--color-primary-border)',
                }}
              >
                <span>Strictly 18+ Members Only</span>
              </div>
            </div>

            {/* Column 2: Platform Navigation */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <h4 style={{ fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-text-primary)' }}>
                Platform
              </h4>
              <NavLink to="/login" style={{ fontSize: '13px', color: 'var(--color-text-secondary)', textDecoration: 'none' }}>Sign In</NavLink>
              <NavLink to="/register" style={{ fontSize: '13px', color: 'var(--color-text-secondary)', textDecoration: 'none' }}>Join the Community</NavLink>
              <NavLink to="/meetups" style={{ fontSize: '13px', color: 'var(--color-text-secondary)', textDecoration: 'none' }}>Community Meetups</NavLink>
              <NavLink to="/membership" style={{ fontSize: '13px', color: 'var(--color-text-secondary)', textDecoration: 'none' }}>Membership &amp; Passes</NavLink>
              <NavLink to="/safety" style={{ fontSize: '13px', color: 'var(--color-text-secondary)', textDecoration: 'none' }}>Safety Principles</NavLink>
            </div>

            {/* Column 3: Legal & Contracts */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <h4 style={{ fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-text-primary)' }}>
                Legal &amp; Policies
              </h4>
              <NavLink to="/terms" style={{ fontSize: '13px', color: 'var(--color-text-secondary)', textDecoration: 'none' }}>Terms &amp; Conditions</NavLink>
              <NavLink to="/privacy" style={{ fontSize: '13px', color: 'var(--color-text-secondary)', textDecoration: 'none' }}>Privacy Policy (DPDP Act)</NavLink>
              <NavLink to="/refund-policy" style={{ fontSize: '13px', color: 'var(--color-text-secondary)', textDecoration: 'none' }}>Payment &amp; Refund Policy</NavLink>
              <NavLink to="/ticket-policy" style={{ fontSize: '13px', color: 'var(--color-text-secondary)', textDecoration: 'none' }}>Meetups &amp; Ticket Policy</NavLink>
              <NavLink to="/legal" style={{ fontSize: '13px', color: 'var(--color-primary)', textDecoration: 'none', fontWeight: '600' }}>Legal &amp; Compliance Hub →</NavLink>
            </div>

            {/* Column 4: Compliance & Redressal */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <h4 style={{ fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-text-primary)' }}>
                Statutory Compliance
              </h4>
              <NavLink to="/grievance" style={{ fontSize: '13px', color: 'var(--color-text-secondary)', textDecoration: 'none' }}>Grievance Redressal (IT Rules)</NavLink>
              <NavLink to="/account-deletion" style={{ fontSize: '13px', color: 'var(--color-text-secondary)', textDecoration: 'none' }}>Data Rights &amp; Erasure (Sec 12)</NavLink>
              <NavLink to="/community-guidelines" style={{ fontSize: '13px', color: 'var(--color-text-secondary)', textDecoration: 'none' }}>Community Guidelines &amp; Safety</NavLink>
              <div style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', marginTop: '4px', lineHeight: 1.4 }}>
                Grievance Officer Email:<br />
                <a href="mailto:grievance@letsmeet.in" style={{ color: 'var(--color-primary)', textDecoration: 'none', fontWeight: '600' }}>
                  grievance@letsmeet.in
                </a>
              </div>
            </div>
          </div>

          {/* Statutory Bottom Disclaimer */}
          <div
            style={{
              borderTop: '1px solid var(--color-border)',
              paddingTop: '24px',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '16px',
              fontSize: '12px',
              color: 'var(--color-text-muted, #9BA4B2)',
            }}
          >
            <p style={{ margin: 0 }}>
              © {new Date().getFullYear()} Let's Meet Technologies. All rights reserved. Registered under the laws of the Republic of India.
            </p>
            <p style={{ margin: 0 }}>
              Governed under Information Technology Act, 2000, IT Rules 2021 &amp; DPDP Act, 2023. Payments powered by PhonePe &amp; UPI.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
