import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Heart,
  ShieldCheck,
  Sparkles,
  Lock,
  ArrowRight,
  CheckCircle2,
  Calendar,
  Globe,
  Check,
  Compass,
  Coffee,
  MapPin,
  EyeOff,
  ShieldAlert,
} from 'lucide-react';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';
import { VerificationBadge, CompatibilityBadge } from '../components/ui/Badges';
import { useTranslation } from '../i18n/LanguageContext';

export const LandingPage = () => {
  const { t, language, setLanguage, availableLanguages } = useTranslation();
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  const languageLabels = {
    en: 'English',
    hi: 'हिंदी',
    mr: 'मराठी',
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--color-canvas)', display: 'flex', flexDirection: 'column' }}>
      {/* Top Header */}
      <header
        style={{
          height: 'var(--header-height)',
          position: 'sticky',
          top: 0,
          zIndex: 'var(--z-sticky)',
        }}
        className="glass-header"
      >
        <div
          style={{
            maxWidth: 'var(--container-max-width)',
            height: '100%',
            margin: '0 auto',
            padding: '0 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {/* Logo */}
          <NavLink to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                fontFamily: 'var(--font-family-brand)',
                fontSize: '24px',
                fontWeight: '800',
                letterSpacing: '-0.02em',
                color: 'var(--color-text-primary)',
              }}
            >
              Amoria<span style={{ color: 'var(--color-primary)' }}>.</span>
            </span>
            <span
              style={{
                fontSize: '10.5px',
                fontFamily: 'var(--font-family-brand)',
                fontWeight: '700',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: 'var(--color-accent-gold-text)',
                backgroundColor: 'var(--color-accent-gold-soft)',
                padding: '2px 8px',
                borderRadius: 'var(--radius-full)',
                border: '1px solid var(--color-accent-gold-border)',
              }}
            >
              Intentional
            </span>
          </NavLink>

          {/* Action CTAs & Language */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {/* Language Selector */}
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
        </div>
      </header>

      {/* Hero Section */}
      <section
        style={{
          padding: '80px 24px 64px 24px',
          maxWidth: 'var(--container-max-width)',
          margin: '0 auto',
          width: '100%',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          alignItems: 'center',
          gap: '48px',
        }}
      >
        {/* Left Column: Headline and Positioning */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 14px',
              backgroundColor: 'var(--color-primary-soft)',
              borderRadius: 'var(--radius-full)',
              border: '1px solid rgba(184, 50, 79, 0.18)',
              fontSize: '12px',
              fontWeight: '600',
              color: 'var(--color-primary)',
              fontFamily: 'var(--font-family-brand)',
              alignSelf: 'flex-start',
            }}
          >
            <Sparkles size={14} />
            <span>{t('landing.heroBadge', 'Curated for Intentional Dating & Committed Relationships')}</span>
          </div>

          <h1
            style={{
              fontSize: 'var(--font-size-display-2xl)',
              fontWeight: '800',
              lineHeight: '1.14',
              letterSpacing: '-0.03em',
              color: 'var(--color-text-primary)',
            }}
          >
            {t('landing.heroTitle1', 'Dating Re-engineered for')}{' '}
            <span style={{ color: 'var(--color-primary)' }}>{t('landing.heroTitle2', 'Enduring Commitment')}</span>.
          </h1>

          <p
            style={{
              fontSize: '17px',
              color: 'var(--color-text-secondary)',
              lineHeight: '1.65',
              maxWidth: '560px',
            }}
          >
            {t('landing.heroSubtitle', 'Amoria moves beyond endless swiping. Trust-focused member verification, introductions thoughtfully curated through 5-pillar compatibility, and privacy protected by default.')}
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', alignItems: 'center', marginTop: '6px' }}>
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
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '18px',
              marginTop: '16px',
              fontSize: '13px',
              color: 'var(--color-text-secondary)',
              fontWeight: '500',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <ShieldCheck size={16} color="var(--color-accent-gold)" /> {t('landing.trustVerified', 'Verified Member Profiles')}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <Lock size={16} color="var(--color-primary)" /> {t('landing.trustPrivacy', 'Photo Shield Privacy')}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <Heart size={16} color="var(--color-primary)" /> {t('landing.trustIntentional', 'Respect-Driven Introductions')}
            </span>
          </div>
        </div>

        {/* Right Column: Visual Product Composition Card */}
        <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-2xl)',
              border: '1px solid var(--color-border)',
              boxShadow: 'var(--shadow-modal)',
              width: '100%',
              maxWidth: '440px',
              overflow: 'hidden',
              animation: 'scaleIn var(--transition-spring)',
            }}
          >
            {/* Image Preview with Badges */}
            <div style={{ position: 'relative', width: '100%', aspectRatio: '4/4.5', backgroundColor: '#EDEAE3' }}>
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=800"
                alt="Amoria Member Showcase"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div
                style={{
                  position: 'absolute',
                  top: '14px',
                  right: '14px',
                }}
              >
                <VerificationBadge status="APPROVED" size="md" />
              </div>
              <div
                style={{
                  position: 'absolute',
                  bottom: '14px',
                  left: '14px',
                }}
              >
                <CompatibilityBadge score={94} tier="Exceptional Resonance" size="md" />
              </div>
            </div>

            {/* Profile Info */}
            <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <h3 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '20px', fontWeight: '700' }}>
                  Aanya, 28
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <Compass size={14} color="var(--color-text-tertiary)" /> Architect & Designer
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <MapPin size={14} color="var(--color-text-tertiary)" /> Mumbai
                  </span>
                </div>
              </div>

              {/* 5 Pillar Mini Progress */}
              <div style={{ padding: '12px', backgroundColor: 'var(--color-canvas)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                <span style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-text-tertiary)', display: 'block', marginBottom: '8px' }}>
                  Why You Align:
                </span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Relationship Intentions (Committed)</span>
                    <strong style={{ color: 'var(--color-success)' }}>98%</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Values & Family</span>
                    <strong style={{ color: 'var(--color-success)' }}>92%</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Core Value Pillars */}
      <section
        style={{
          padding: '64px 24px',
          backgroundColor: '#FFFFFF',
          borderTop: '1px solid var(--color-border)',
          borderBottom: '1px solid var(--color-border)',
        }}
      >
        <div style={{ maxWidth: 'var(--container-max-width)', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '44px' }}>
            <h2 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '10px' }}>
              Why Meaningful Connections Start on Amoria
            </h2>
            <p style={{ fontSize: '15px', color: 'var(--color-text-secondary)', maxWidth: '580px', margin: '0 auto' }}>
              Designed specifically for individuals who value emotional resonance, intentionality, and long-term partnership.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '24px',
            }}
          >
            {/* Pillar 1 */}
            <div
              style={{
                padding: '32px 24px',
                borderRadius: 'var(--radius-xl)',
                border: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-canvas)',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
              }}
              className="card-lift"
            >
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: 'var(--radius-lg)',
                  backgroundColor: 'var(--color-primary-soft)',
                  color: 'var(--color-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Sparkles size={24} />
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: '700' }}>
                {t('landing.pillar1Title', 'Daily Curated Introductions')}
              </h3>
              <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: '1.6' }}>
                {t('landing.pillar1Desc', 'Receive up to five high-harmony introductions each day, selected through values, intentions, and lifestyle alignment.')}
              </p>
            </div>

            {/* Pillar 2 */}
            <div
              style={{
                padding: '32px 24px',
                borderRadius: 'var(--radius-xl)',
                border: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-canvas)',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
              }}
              className="card-lift"
            >
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: 'var(--radius-lg)',
                  backgroundColor: 'var(--color-accent-gold-soft)',
                  color: 'var(--color-accent-gold-text)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ShieldCheck size={24} />
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: '700' }}>
                {t('landing.pillar2Title', '5-Pillar Compatibility Architecture')}
              </h3>
              <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: '1.6' }}>
                {t('landing.pillar2Desc', 'Deep psychological resonance across Relationship Intentions (30%), Values & Family (25%), Lifestyle Rhythms (20%), Interests (15%), and Proximity (10%).')}
              </p>
            </div>

            {/* Pillar 3 */}
            <div
              style={{
                padding: '32px 24px',
                borderRadius: 'var(--radius-xl)',
                border: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-canvas)',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
              }}
              className="card-lift"
            >
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: 'var(--radius-lg)',
                  backgroundColor: 'var(--color-success-soft)',
                  color: 'var(--color-success)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Calendar size={24} />
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: '700' }}>
                {t('landing.pillar3Title', 'Relationship-First Date Journey')}
              </h3>
              <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: '1.6' }}>
                {t('landing.pillar3Desc', 'From thoughtful conversation to structured first-date proposals, completed dates, and confidential private reflections.')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Safety & Photo Shield Section */}
      <section style={{ padding: '72px 24px', maxWidth: 'var(--container-max-width)', margin: '0 auto', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <h2 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '10px' }}>
            Uncompromising Trust, Safety & Discretion
          </h2>
          <p style={{ fontSize: '15px', color: 'var(--color-text-secondary)', maxWidth: '580px', margin: '0 auto' }}>
            Built for accomplished professionals who seek genuine privacy and verified authenticity.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
          <div style={{ padding: '24px', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
            <ShieldCheck size={26} color="var(--color-accent-gold)" style={{ marginBottom: '12px' }} />
            <h4 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '8px' }}>Authenticity & Trust Verification</h4>
            <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: '1.6' }}>
              {t('landing.trustVerificationDesc', 'Profiles are eligible for identity verification reviewed confidentially by our Trust & Safety team before earning the verified badge.')}
            </p>
          </div>

          <div style={{ padding: '24px', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
            <EyeOff size={26} color="var(--color-primary)" style={{ marginBottom: '12px' }} />
            <h4 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '8px' }}>Private Photo Shield</h4>
            <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: '1.6' }}>
              Designate photos as private. Only members you grant permission can view your private gallery, keeping your professional reputation secure.
            </p>
          </div>

          <div style={{ padding: '24px', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
            <ShieldAlert size={26} color="var(--color-success)" style={{ marginBottom: '12px' }} />
            <h4 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '8px' }}>Intentional, Transparent Introductions</h4>
            <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: '1.6' }}>
              No gamified swipes, no casino algorithms designed to keep you single. Amoria's sole objective is helping you graduate into a committed relationship.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Bottom Banner */}
      <section style={{ padding: '60px 24px', backgroundColor: 'var(--color-primary-soft)', borderTop: '1px solid var(--color-border)' }}>
        <div style={{ maxWidth: '640px', margin: '0 auto', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '20px', alignItems: 'center' }}>
          <h2 style={{ fontSize: '28px', fontWeight: '800', color: 'var(--color-text-primary)' }}>
            {t('landing.ctaBannerTitle', 'Ready for intentional, committed love?')}
          </h2>
          <p style={{ fontSize: '16px', color: 'var(--color-text-secondary)', lineHeight: '1.6' }}>
            {t('landing.ctaBannerSubtitle', 'Join a selective community of individuals seeking depth, emotional safety, and enduring partnership.')}
          </p>
          <NavLink to="/register">
            <PrimaryButton size="lg" icon={ArrowRight}>
              {t('landing.ctaBannerBtn', 'Apply for Membership')}
            </PrimaryButton>
          </NavLink>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ backgroundColor: '#FFFFFF', borderTop: '1px solid var(--color-border)', padding: '36px 24px' }}>
        <div style={{ maxWidth: 'var(--container-max-width)', margin: '0 auto', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '20px' }}>
          <div>
            <span style={{ fontFamily: 'var(--font-family-brand)', fontSize: '20px', fontWeight: '800', color: 'var(--color-text-primary)' }}>
              Amoria<span style={{ color: 'var(--color-primary)' }}>.</span>
            </span>
            <p style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', marginTop: '4px' }}>
              © {new Date().getFullYear()} Amoria Dating Inc. All rights reserved. Intentional Dating & Committed Relationships.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '20px', fontSize: '13px', color: 'var(--color-text-secondary)' }}>
            <NavLink to="/login" style={{ transition: 'color var(--transition-fast)' }}>Sign In</NavLink>
            <NavLink to="/register" style={{ transition: 'color var(--transition-fast)' }}>Membership</NavLink>
            <NavLink to="/safety" style={{ transition: 'color var(--transition-fast)' }}>Safety Principles</NavLink>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
