import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Briefcase,
  Users,
  Compass,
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
  Award,
  Crown,
} from 'lucide-react';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';
import { VerificationBadge } from '../components/ui/Badges';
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
            <NavLink
              to="/meetups"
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
              {t('landing.ctaSecondary', 'Explore Meetups')}
            </NavLink>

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

            <NavLink
              to="/membership"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 16px',
                borderRadius: 'var(--radius-full)',
                background: 'linear-gradient(135deg, #B8324F 0%, #E11D48 100%)',
                color: '#FFFFFF',
                fontWeight: '700',
                fontSize: '13px',
                textDecoration: 'none',
                boxShadow: '0 2px 10px rgba(184, 50, 79, 0.35)',
                transition: 'all 0.2s ease',
                whiteSpace: 'nowrap',
              }}
              title="Buy Premium Membership (₹199)"
            >
              <Crown size={15} />
              <span>Buy Now (₹199)</span>
            </NavLink>

            <NavLink to="/login">
              <SecondaryButton size="sm">{t('landing.ctaSignIn', 'Member Sign In')}</SecondaryButton>
            </NavLink>
            <NavLink to="/register">
              <PrimaryButton size="sm">{t('landing.ctaPrimary', 'Discover Your Community')}</PrimaryButton>
            </NavLink>
          </div>

          {/* Mobile Header Actions (Buy Now + Sign In + Hamburger Toggle) */}
          <div className="landing-header-mobile-actions" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <NavLink
              to="/membership"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '6px 12px',
                borderRadius: 'var(--radius-full)',
                background: 'linear-gradient(135deg, #B8324F 0%, #E11D48 100%)',
                color: '#FFFFFF',
                fontWeight: '700',
                fontSize: '12px',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
              }}
            >
              <Crown size={13} />
              <span>Buy Now</span>
            </NavLink>
            <NavLink to="/login" className="landing-mobile-signin-btn">
              {t('landing.ctaSignIn', 'Member Sign In')}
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
              <NavLink to="/membership" onClick={() => setMobileMenuOpen(false)} style={{ textDecoration: 'none' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    padding: '12px 16px',
                    borderRadius: 'var(--radius-lg)',
                    background: 'linear-gradient(135deg, #B8324F 0%, #E11D48 100%)',
                    color: '#FFFFFF',
                    fontWeight: '700',
                    fontSize: '14px',
                    boxShadow: '0 4px 14px rgba(184, 50, 79, 0.35)',
                  }}
                >
                  <Crown size={18} />
                  <span>Buy Now — ₹199</span>
                </div>
              </NavLink>

              <NavLink to="/register" onClick={() => setMobileMenuOpen(false)}>
                <PrimaryButton fullWidth size="lg" icon={ArrowRight}>
                  {t('landing.ctaPrimary', 'Discover Your Community')}
                </PrimaryButton>
              </NavLink>

              <NavLink to="/meetups" onClick={() => setMobileMenuOpen(false)} style={{ textDecoration: 'none' }}>
                <SecondaryButton fullWidth size="md">
                  {t('landing.ctaSecondary', 'Explore Meetups')}
                </SecondaryButton>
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
                  <span>{t('landing.ctaSignIn', 'Member Sign In')}</span>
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
            <span>{t('landing.heroBadge', 'A NEW WAY TO CONNECT')}</span>
          </div>

          <h1 className="landing-hero-title">
            {t('landing.heroTitle', 'Meet People. Build Connections. Create Opportunities.')}
          </h1>

          <p className="landing-hero-subtitle">
            {t(
              'landing.heroSubtitle',
              'Discover professionals, connect with like-minded people, organize meaningful meetings, and explore new business and social opportunities.'
            )}
          </p>

          <div className="landing-hero-ctas">
            <NavLink to="/membership" style={{ textDecoration: 'none' }}>
              <button
                type="button"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  padding: '12px 24px',
                  borderRadius: 'var(--radius-full)',
                  background: 'linear-gradient(135deg, #5f259f 0%, #B8324F 100%)',
                  color: '#FFFFFF',
                  fontWeight: '700',
                  fontSize: '15px',
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: '0 4px 16px rgba(184, 50, 79, 0.35)',
                  transition: 'all 0.2s ease',
                  whiteSpace: 'nowrap',
                  height: '48px',
                }}
              >
                <Crown size={18} />
                <span>Buy Now (₹199)</span>
                <ArrowRight size={16} />
              </button>
            </NavLink>
            <NavLink to="/register">
              <PrimaryButton size="lg" icon={ArrowRight}>
                {t('landing.ctaPrimary', 'Discover Your Community')}
              </PrimaryButton>
            </NavLink>
            <NavLink to="/meetups">
              <SecondaryButton size="lg">
                {t('landing.ctaSecondary', 'Explore Meetups')}
              </SecondaryButton>
            </NavLink>
          </div>

          {/* Supporting line */}
          <div className="landing-supporting-line">
            <span>{t('landing.supportingLine', 'Business Networking · Real Connections · Community Meetups')}</span>
          </div>

          {/* Trust Badges */}
          <div className="landing-trust-badges">
            <span className="landing-trust-item">
              <ShieldCheck size={16} color="var(--color-accent-gold)" />
              <span>Verified Professionals &amp; Members</span>
            </span>
            <span className="landing-trust-item">
              <Lock size={16} color="var(--color-primary)" />
              <span>Privacy &amp; Profile Control</span>
            </span>
            <span className="landing-trust-item">
              <Briefcase size={16} color="var(--color-primary)" />
              <span>Collaborations &amp; Real Meetups</span>
            </span>
          </div>
        </div>

        {/* Right Column: Visual Product Showcase Card */}
        <div className="landing-hero-right">
          <div className="landing-product-card card-lift">
            <div className="landing-product-image-wrap">
              <img
                src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=800"
                alt="Let's Meet Professional Community Member"
                className="landing-product-img"
              />
              <div className="landing-badge-top-right">
                <VerificationBadge status="APPROVED" size="sm" />
              </div>
              <div className="landing-badge-bottom-left">
                <div
                  style={{
                    backgroundColor: 'rgba(15, 23, 42, 0.85)',
                    backdropFilter: 'blur(8px)',
                    color: '#FFFFFF',
                    padding: '4px 10px',
                    borderRadius: 'var(--radius-full)',
                    fontSize: '11.5px',
                    fontWeight: '700',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <Award size={13} color="#FBBF24" />
                  <span>Verified Professional</span>
                </div>
              </div>
            </div>

            {/* Profile Info */}
            <div className="landing-product-body">
              <div>
                <h3 className="landing-product-name">Aanya Verma, 28</h3>
                <div className="landing-product-meta">
                  <span className="landing-product-meta-item">
                    <Compass size={14} color="var(--color-text-tertiary)" /> Architect &amp; Urban Designer
                  </span>
                  <span className="landing-product-meta-item">
                    <MapPin size={14} color="var(--color-text-tertiary)" /> Mumbai
                  </span>
                </div>
              </div>

              {/* Shared Interests & Collaboration Box */}
              <div className="landing-alignment-box">
                <span className="landing-alignment-label">Professional &amp; Community Interests:</span>
                <div className="landing-alignment-list">
                  <div className="landing-alignment-row">
                    <span>Sustainable Architecture &amp; Urbanism</span>
                    <strong>Active</strong>
                  </div>
                  <div className="landing-alignment-row">
                    <span>Startup Networking &amp; Creative Circles</span>
                    <strong>Collaborator</strong>
                  </div>
                  <div className="landing-alignment-row">
                    <span>Weekend City Explorer Meetups</span>
                    <strong>Organizer</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. People-Discovery Section */}
      <section className="landing-pillars-section">
        <div className="landing-pillars-inner">
          <div className="landing-section-header">
            <h2 className="landing-section-title">
              {t('landing.discoveryTitle', 'Discover New People. Discover New Opportunities.')}
            </h2>
            <p className="landing-section-subtitle">
              {t(
                'landing.discoverySubtitle',
                'Meet professionals, expand your social circle, explore shared interests, and discover new opportunities to connect online and offline.'
              )}
            </p>
          </div>

          <div className="landing-pillars-grid">
            {/* Card 1: Business & Professional Discovery */}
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
                {t('landing.discoveryCard1Title', 'Business & Professional Discovery')}
              </h3>
              <p className="landing-pillar-desc">
                {t(
                  'landing.discoveryCard1Desc',
                  'Discover professionals, entrepreneurs, and people who share your interests, goals, or industry.'
                )}
              </p>
            </div>

            {/* Card 2: Interest-Based Connections */}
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
                {t('landing.discoveryCard2Title', 'Interest-Based Connections')}
              </h3>
              <p className="landing-pillar-desc">
                {t(
                  'landing.discoveryCard2Desc',
                  'Connect with people who share your hobbies, expertise, interests, and passion for new experiences.'
                )}
              </p>
            </div>

            {/* Card 3: Grow Your Network */}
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
                {t('landing.discoveryCard3Title', 'Grow Your Network')}
              </h3>
              <p className="landing-pillar-desc">
                {t(
                  'landing.discoveryCard3Desc',
                  'Build meaningful professional relationships, exchange ideas, and expand your community.'
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Journey Section: From Online Connections to Real-World Opportunities */}
      <section className="landing-journey-section">
        <div className="landing-journey-inner">
          <div className="landing-section-header">
            <h2 className="landing-section-title">
              {t('landing.journeyTitle', 'From Online Connections to Real-World Opportunities')}
            </h2>
            <p className="landing-section-subtitle">
              {t(
                'landing.journeySubtitle',
                'Discover people online, start conversations, explore common interests, and participate in professional and social meetups.'
              )}
            </p>
          </div>

          <div className="landing-journey-grid">
            {/* Step 1 */}
            <div className="landing-journey-card">
              <div className="landing-journey-badge">01</div>
              <h3 className="landing-journey-title">
                {t('landing.journeyStep1Title', 'Connect Online')}
              </h3>
              <p className="landing-journey-desc">
                {t(
                  'landing.journeyStep1Desc',
                  'Discover people and professionals who share your interests, goals, or community.'
                )}
              </p>
            </div>

            {/* Step 2 */}
            <div className="landing-journey-card">
              <div className="landing-journey-badge">02</div>
              <h3 className="landing-journey-title">
                {t('landing.journeyStep2Title', 'Start a Conversation')}
              </h3>
              <p className="landing-journey-desc">
                {t(
                  'landing.journeyStep2Desc',
                  'Exchange ideas, introduce yourself, and explore opportunities to connect.'
                )}
              </p>
            </div>

            {/* Step 3 */}
            <div className="landing-journey-card">
              <div className="landing-journey-badge">03</div>
              <h3 className="landing-journey-title">
                {t('landing.journeyStep3Title', 'Join Community Meetups')}
              </h3>
              <p className="landing-journey-desc">
                {t(
                  'landing.journeyStep3Desc',
                  'Participate in business networking events, workshops, group activities, and social gatherings.'
                )}
              </p>
            </div>

            {/* Step 4 */}
            <div className="landing-journey-card">
              <div className="landing-journey-badge">04</div>
              <h3 className="landing-journey-title">
                {t('landing.journeyStep4Title', 'Create Real-World Opportunities')}
              </h3>
              <p className="landing-journey-desc">
                {t(
                  'landing.journeyStep4Desc',
                  'Turn meaningful conversations into collaborations, shared experiences, and lasting professional or social connections.'
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Trust, Safety & Privacy Section */}
      <section className="landing-safety-section">
        <div className="landing-section-header">
          <h2 className="landing-section-title">
            {t('landing.trustTitle', 'A Community Built on Trust, Safety & Respect')}
          </h2>
          <p className="landing-section-subtitle">
            {t(
              'landing.trustSubtitle',
              'A welcoming space to discover people, build professional and social connections, and participate in community experiences with confidence.'
            )}
          </p>
        </div>

        <div className="landing-safety-grid">
          {/* Card 1: Community Standards */}
          <div className="landing-safety-card card-lift">
            <ShieldCheck size={26} color="var(--color-accent-gold)" className="landing-safety-card-icon" />
            <h4 className="landing-safety-card-title">
              {t('landing.trustCard1Title', 'Community Standards')}
            </h4>
            <p className="landing-safety-card-desc">
              {t(
                'landing.trustCard1Desc',
                'Clear community guidelines help members interact respectfully and responsibly.'
              )}
            </p>
          </div>

          {/* Card 2: Privacy & Profile Control */}
          <div className="landing-safety-card card-lift">
            <EyeOff size={26} color="var(--color-primary)" className="landing-safety-card-icon" />
            <h4 className="landing-safety-card-title">
              {t('landing.trustCard2Title', 'Privacy & Profile Control')}
            </h4>
            <p className="landing-safety-card-desc">
              {t(
                'landing.trustCard2Desc',
                'Understand your privacy choices and manage your profile information using the controls available in the application.'
              )}
            </p>
          </div>

          {/* Card 3: Respectful Connections */}
          <div className="landing-safety-card card-lift">
            <Lock size={26} color="var(--color-primary)" className="landing-safety-card-icon" />
            <h4 className="landing-safety-card-title">
              {t('landing.trustCard3Title', 'Respectful Connections')}
            </h4>
            <p className="landing-safety-card-desc">
              {t(
                'landing.trustCard3Desc',
                'Encourage professional courtesy, consent, respectful communication, and responsible community behaviour.'
              )}
            </p>
          </div>

          {/* Card 4: Safer In-Person Meetups */}
          <div className="landing-safety-card card-lift">
            <Calendar size={26} color="var(--color-success)" className="landing-safety-card-icon" />
            <h4 className="landing-safety-card-title">
              {t('landing.trustCard4Title', 'Safer In-Person Meetups')}
            </h4>
            <p className="landing-safety-card-desc">
              {t(
                'landing.trustCard4Desc',
                'Help participants understand event details, organiser instructions, and appropriate safety precautions before meeting in person.'
              )}
            </p>
          </div>
        </div>
      </section>

      {/* 6. CTA Bottom Banner */}
      <section className="landing-cta-banner-section">
        <div className="landing-cta-banner-inner">
          <h2 className="landing-cta-banner-title">
            {t('landing.ctaBannerTitle', 'Ready to Meet Your People?')}
          </h2>
          <p className="landing-cta-banner-subtitle">
            {t(
              'landing.ctaBannerSubtitle',
              'Join a growing community to discover professionals, build connections, explore new opportunities, and experience exciting meetups.'
            )}
          </p>
          <div className="landing-cta-banner-btn-wrap">
            <NavLink to="/register">
              <PrimaryButton size="lg" icon={ArrowRight}>
                {t('landing.ctaBannerBtn', 'Join the Community')}
              </PrimaryButton>
            </NavLink>
          </div>
          <div className="landing-supporting-line" style={{ marginTop: '4px' }}>
            <span>{t('landing.ctaBannerSupporting', 'Discover People · Build Connections · Experience More')}</span>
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
                Business Networking &amp; Real-Life Connections
              </p>
              <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: 1.6, margin: 0 }}>
                Discover professionals, connect with like-minded people, organize meaningful meetings, and explore new business and social opportunities.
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
              <NavLink to="/login" style={{ fontSize: '13px', color: 'var(--color-text-secondary)', textDecoration: 'none' }}>Member Sign In</NavLink>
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
              Governed under Information Technology Act, 2000, IT Rules 2021 &amp; DPDP Act, 2023. Payments powered by Razorpay.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
