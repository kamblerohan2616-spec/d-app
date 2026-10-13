import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Heart,
  ShieldCheck,
  Sparkles,
  Lock,
  ArrowRight,
  Calendar,
  Globe,
  Check,
  Compass,
  MapPin,
  EyeOff,
  ShieldAlert,
  Menu,
  X,
} from 'lucide-react';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';
import { VerificationBadge, CompatibilityBadge } from '../components/ui/Badges';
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
            <span className="landing-logo-text" style={{ fontWeight: '800', fontSize: '1.3rem', background: 'linear-gradient(135deg, #FF6B35, #FF3CAC, #A855F7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              Let's Meet
            </span>
          </NavLink>

          {/* Desktop Navigation CTAs & Language Selector */}
          <div className="landing-header-desktop-actions">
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
              <SecondaryButton size="sm">{t('nav.signIn', 'Sign In')}</SecondaryButton>
            </NavLink>
            <NavLink to="/register">
              <PrimaryButton size="sm">{t('nav.getStarted', 'Apply for Membership')}</PrimaryButton>
            </NavLink>
          </div>

          {/* Mobile Header Actions (Sign In + Hamburger Toggle) */}
          <div className="landing-header-mobile-actions">
            <NavLink to="/login" className="landing-mobile-signin-btn">
              {t('nav.signIn', 'Sign In')}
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
                <span>Intentional Discover Platform</span>
              </div>

              {/* Primary Mobile CTA */}
              <NavLink to="/register" onClick={() => setMobileMenuOpen(false)}>
                <PrimaryButton fullWidth size="lg" icon={ArrowRight}>
                  {t('nav.getStarted', 'Apply for Membership')}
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
                  <span>{t('nav.signIn', 'Sign In')}</span>
                  <ArrowRight size={15} color="var(--color-text-tertiary)" />
                </NavLink>
                <NavLink
                  to="/safety"
                  className="landing-drawer-link"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <span>{t('landing.safetyLink', 'Safety Principles')}</span>
                  <ArrowRight size={15} color="var(--color-text-tertiary)" />
                </NavLink>
              </div>
            </div>
          </>
        )}
      </header>

      {/* 2. Hero Section */}
      <section className="landing-hero-section">
        {/* Left Column: Editorial Headline & Actions */}
        <div className="landing-hero-left">
          <div className="landing-hero-badge">
            <Sparkles size={13} style={{ flexShrink: 0 }} />
            <span>{t('landing.heroBadge', 'Curated for Intentional Discover & Committed Relationships')}</span>
          </div>

          <h1 className="landing-hero-title">
            {t('landing.heroTitle1', 'Discover Re-engineered for')}{' '}
            <span className="landing-hero-title-accent">{t('landing.heroTitle2', 'Enduring Commitment')}</span>.
          </h1>

          <p className="landing-hero-subtitle">
            {t('landing.heroSubtitle', 'Let's Meet moves beyond endless swiping. Trust-focused member verification, introductions thoughtfully curated through 5-pillar compatibility, and privacy protected by default.')}
          </p>

          <div className="landing-hero-ctas">
            <NavLink to="/register">
              <PrimaryButton size="lg" icon={ArrowRight}>
                {t('landing.ctaApply', 'Begin Intentional Journey')}
              </PrimaryButton>
            </NavLink>
            <NavLink to="/login">
              <SecondaryButton size="lg">
                {t('landing.ctaSignIn', 'Member Sign In')}
              </SecondaryButton>
            </NavLink>
          </div>

          {/* Trust Badges */}
          <div className="landing-trust-badges">
            <span className="landing-trust-item">
              <ShieldCheck size={16} color="var(--color-accent-gold)" />
              <span>{t('landing.trustVerified', 'Verified Member Profiles')}</span>
            </span>
            <span className="landing-trust-item">
              <Lock size={16} color="var(--color-primary)" />
              <span>{t('landing.trustPrivacy', 'Photo Shield Privacy')}</span>
            </span>
            <span className="landing-trust-item">
              <Heart size={16} color="var(--color-primary)" />
              <span>{t('landing.trustIntentional', 'Respect-Driven Introductions')}</span>
            </span>
          </div>
        </div>

        {/* Right Column: Visual Product Showcase Card */}
        <div className="landing-hero-right">
          <div className="landing-product-card card-lift">
            {/* Image Preview with Badges */}
            <div className="landing-product-image-wrap">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=800"
                alt="Let's Meet Member Showcase"
                className="landing-product-img"
              />
              <div className="landing-badge-top-right">
                <VerificationBadge status="APPROVED" size="sm" />
              </div>
              <div className="landing-badge-bottom-left">
                <CompatibilityBadge score={94} tier="Exceptional Resonance" size="sm" />
              </div>
            </div>

            {/* Profile Info */}
            <div className="landing-product-body">
              <div>
                <h3 className="landing-product-name">
                  Aanya, 28
                </h3>
                <div className="landing-product-meta">
                  <span className="landing-product-meta-item">
                    <Compass size={14} color="var(--color-text-tertiary)" /> Architect & Designer
                  </span>
                  <span className="landing-product-meta-item">
                    <MapPin size={14} color="var(--color-text-tertiary)" /> Mumbai
                  </span>
                </div>
              </div>

              {/* 5-Pillar Mini Alignment Box */}
              <div className="landing-alignment-box">
                <span className="landing-alignment-label">
                  Why You Align:
                </span>
                <div className="landing-alignment-list">
                  <div className="landing-alignment-row">
                    <span>Relationship Intentions (Committed)</span>
                    <strong>98%</strong>
                  </div>
                  <div className="landing-alignment-row">
                    <span>Values & Family</span>
                    <strong>92%</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Core Value Pillars Section */}
      <section className="landing-pillars-section">
        <div className="landing-pillars-inner">
          <div className="landing-section-header">
            <h2 className="landing-section-title">
              Why Meaningful Connections Start on Let's Meet
            </h2>
            <p className="landing-section-subtitle">
              Designed specifically for individuals who value emotional resonance, intentionality, and long-term partnership.
            </p>
          </div>

          <div className="landing-pillars-grid">
            {/* Pillar 1 */}
            <div className="landing-pillar-card card-lift">
              <div
                className="landing-pillar-icon"
                style={{
                  backgroundColor: 'var(--color-primary-soft)',
                  color: 'var(--color-primary)',
                }}
              >
                <Sparkles size={22} />
              </div>
              <h3 className="landing-pillar-title">
                {t('landing.pillar1Title', 'Daily Curated Introductions')}
              </h3>
              <p className="landing-pillar-desc">
                {t('landing.pillar1Desc', 'Receive up to five high-harmony introductions each day, selected through values, intentions, and lifestyle alignment.')}
              </p>
            </div>

            {/* Pillar 2 */}
            <div className="landing-pillar-card card-lift">
              <div
                className="landing-pillar-icon"
                style={{
                  backgroundColor: 'var(--color-accent-gold-soft)',
                  color: 'var(--color-accent-gold-text)',
                }}
              >
                <ShieldCheck size={22} />
              </div>
              <h3 className="landing-pillar-title">
                {t('landing.pillar2Title', '5-Pillar Compatibility Architecture')}
              </h3>
              <p className="landing-pillar-desc">
                {t('landing.pillar2Desc', 'Deep psychological resonance across Relationship Intentions (30%), Values & Family (25%), Lifestyle Rhythms (20%), Interests (15%), and Proximity (10%).')}
              </p>
            </div>

            {/* Pillar 3 */}
            <div className="landing-pillar-card card-lift">
              <div
                className="landing-pillar-icon"
                style={{
                  backgroundColor: 'var(--color-success-soft)',
                  color: 'var(--color-success)',
                }}
              >
                <Calendar size={22} />
              </div>
              <h3 className="landing-pillar-title">
                {t('landing.pillar3Title', 'Relationship-First Date Journey')}
              </h3>
              <p className="landing-pillar-desc">
                {t('landing.pillar3Desc', 'From thoughtful conversation to structured first-date proposals, completed dates, and confidential private reflections.')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Safety & Photo Shield Section */}
      <section className="landing-safety-section">
        <div className="landing-section-header">
          <h2 className="landing-section-title">
            Uncompromising Trust, Safety & Discretion
          </h2>
          <p className="landing-section-subtitle">
            Built for accomplished professionals who seek genuine privacy and verified authenticity.
          </p>
        </div>

        <div className="landing-safety-grid">
          <div className="landing-safety-card card-lift">
            <ShieldCheck size={26} color="var(--color-accent-gold)" className="landing-safety-card-icon" />
            <h4 className="landing-safety-card-title">Authenticity & Trust Verification</h4>
            <p className="landing-safety-card-desc">
              {t('landing.trustVerificationDesc', 'Profiles are eligible for identity verification reviewed confidentially by our Trust & Safety team before earning the verified badge.')}
            </p>
          </div>

          <div className="landing-safety-card card-lift">
            <EyeOff size={26} color="var(--color-primary)" className="landing-safety-card-icon" />
            <h4 className="landing-safety-card-title">Private Photo Shield</h4>
            <p className="landing-safety-card-desc">
              Designate photos as private. Only members you grant permission can view your private gallery, keeping your professional reputation secure.
            </p>
          </div>

          <div className="landing-safety-card card-lift">
            <ShieldAlert size={26} color="var(--color-success)" className="landing-safety-card-icon" />
            <h4 className="landing-safety-card-title">Intentional, Transparent Introductions</h4>
            <p className="landing-safety-card-desc">
              No gamified swipes, no casino algorithms designed to keep you single. Let's Meet's sole objective is helping you graduate into a committed relationship.
            </p>
          </div>
        </div>
      </section>

      {/* 5. CTA Bottom Banner */}
      <section className="landing-cta-banner-section">
        <div className="landing-cta-banner-inner">
          <h2 className="landing-cta-banner-title">
            {t('landing.ctaBannerTitle', 'Ready for intentional, committed love?')}
          </h2>
          <p className="landing-cta-banner-subtitle">
            {t('landing.ctaBannerSubtitle', 'Join a selective community of individuals seeking depth, emotional safety, and enduring partnership.')}
          </p>
          <div className="landing-cta-banner-btn-wrap">
            <NavLink to="/register">
              <PrimaryButton size="lg" icon={ArrowRight}>
                {t('landing.ctaBannerBtn', 'Apply for Membership')}
              </PrimaryButton>
            </NavLink>
          </div>
        </div>
      </section>

      {/* 6. Footer */}
      <footer className="landing-footer" style={{ borderTop: '1px solid var(--color-border)', backgroundColor: '#FFFFFF', padding: '56px 24px 32px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '40px' }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '32px',
          }}>
            {/* Column 1: Brand & Identity */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <span className="landing-footer-logo" style={{ fontSize: '24px', fontWeight: '800', fontFamily: 'var(--font-brand)' }}>
                Let's Meet<span style={{ color: 'var(--color-primary)' }}>.</span>
              </span>
              <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: 1.6, margin: 0 }}>
                India's premier intentional discover & committed relationship platform. Built for accomplished adults seeking values alignment and enduring partnerships.
              </p>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--color-primary)', backgroundColor: 'var(--color-primary-soft)', padding: '4px 10px', borderRadius: 'var(--radius-full)', width: 'fit-content', border: '1px solid var(--color-primary-border)' }}>
                <span>Strictly 18+ Members Only</span>
              </div>
            </div>

            {/* Column 2: Platform Navigation */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <h4 style={{ fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-text-primary)' }}>
                Platform
              </h4>
              <NavLink to="/login" style={{ fontSize: '13px', color: 'var(--color-text-secondary)', textDecoration: 'none' }}>Sign In</NavLink>
              <NavLink to="/register" style={{ fontSize: '13px', color: 'var(--color-text-secondary)', textDecoration: 'none' }}>Apply for Membership</NavLink>
              <NavLink to="/meetups" style={{ fontSize: '13px', color: 'var(--color-text-secondary)', textDecoration: 'none' }}>Curated Meetups</NavLink>
              <NavLink to="/safety" style={{ fontSize: '13px', color: 'var(--color-text-secondary)', textDecoration: 'none' }}>Safety Principles</NavLink>
            </div>

            {/* Column 3: Legal & Contracts */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <h4 style={{ fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-text-primary)' }}>
                Legal Policies
              </h4>
              <NavLink to="/terms" style={{ fontSize: '13px', color: 'var(--color-text-secondary)', textDecoration: 'none' }}>Terms & Conditions</NavLink>
              <NavLink to="/privacy" style={{ fontSize: '13px', color: 'var(--color-text-secondary)', textDecoration: 'none' }}>Privacy Policy (DPDP Act)</NavLink>
              <NavLink to="/refund-policy" style={{ fontSize: '13px', color: 'var(--color-text-secondary)', textDecoration: 'none' }}>Refund & Payments Policy</NavLink>
              <NavLink to="/ticket-policy" style={{ fontSize: '13px', color: 'var(--color-text-secondary)', textDecoration: 'none' }}>Meetups & Ticket Policy</NavLink>
              <NavLink to="/legal" style={{ fontSize: '13px', color: 'var(--color-primary)', textDecoration: 'none', fontWeight: '600' }}>Legal & Compliance Hub →</NavLink>
            </div>

            {/* Column 4: Compliance & Redressal */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <h4 style={{ fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-text-primary)' }}>
                Statutory Compliance
              </h4>
              <NavLink to="/grievance" style={{ fontSize: '13px', color: 'var(--color-text-secondary)', textDecoration: 'none' }}>Grievance Redressal (IT Rules)</NavLink>
              <NavLink to="/account-deletion" style={{ fontSize: '13px', color: 'var(--color-text-secondary)', textDecoration: 'none' }}>Data Rights & Erasure (Sec 12)</NavLink>
              <NavLink to="/community-guidelines" style={{ fontSize: '13px', color: 'var(--color-text-secondary)', textDecoration: 'none' }}>Community Guidelines & Safety</NavLink>
              <div style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', marginTop: '4px', lineHeight: 1.4 }}>
                Grievance Officer Email:<br />
                <a href="mailto:grievance@letsmeet.in" style={{ color: 'var(--color-primary)', textDecoration: 'none', fontWeight: '600' }}>grievance@letsmeet.in</a>
              </div>
            </div>
          </div>

          {/* Statutory Bottom Disclaimer */}
          <div style={{
            borderTop: '1px solid var(--color-border)',
            paddingTop: '24px',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '16px',
            fontSize: '12px',
            color: 'var(--color-text-muted, #9BA4B2)',
          }}>
            <p style={{ margin: 0 }}>
              © {new Date().getFullYear()} Let's Meet Technologies. All rights reserved. Registered under the laws of the Republic of India.
            </p>
            <p style={{ margin: 0 }}>
              Governed under Information Technology Act, 2000, IT Rules 2021 & DPDP Act, 2023. Payments powered by Razorpay.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
