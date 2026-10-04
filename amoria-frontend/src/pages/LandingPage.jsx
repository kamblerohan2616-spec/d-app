import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Heart,
  ShieldCheck,
  Sparkles,
  Lock,
  Compass,
  ArrowRight,
  CheckCircle2,
  Users,
} from 'lucide-react';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';

export const LandingPage = () => {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--color-canvas)', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <header
        style={{
          height: 'var(--header-height)',
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid var(--color-border)',
          position: 'sticky',
          top: 0,
          zIndex: 'var(--z-sticky)',
        }}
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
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
                fontSize: '11px',
                fontFamily: 'var(--font-family-brand)',
                fontWeight: '600',
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                color: 'var(--color-accent-gold)',
                backgroundColor: 'var(--color-accent-gold-soft)',
                padding: '2px 8px',
                borderRadius: 'var(--radius-full)',
                border: '1px solid var(--color-accent-gold-border)',
              }}
            >
              Intentional
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <NavLink to="/login">
              <SecondaryButton size="sm">Sign In</SecondaryButton>
            </NavLink>
            <NavLink to="/register">
              <PrimaryButton size="sm">Apply for Membership</PrimaryButton>
            </NavLink>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section
        style={{
          padding: '80px 24px 60px 24px',
          textAlign: 'center',
          maxWidth: '860px',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '24px',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 14px',
            backgroundColor: 'var(--color-primary-soft)',
            borderRadius: 'var(--radius-full)',
            border: '1px solid rgba(184, 50, 79, 0.2)',
            fontSize: '12px',
            fontWeight: '600',
            color: 'var(--color-primary)',
            fontFamily: 'var(--font-family-brand)',
          }}
        >
          <Sparkles size={14} />
          <span>Curated for Intentional Dating & Committed Relationships</span>
        </div>

        <h1
          style={{
            fontSize: 'var(--font-size-display-2xl)',
            fontWeight: '800',
            lineHeight: '1.15',
            letterSpacing: '-0.03em',
            color: 'var(--color-text-primary)',
          }}
        >
          Dating Re-engineered for{' '}
          <span style={{ color: 'var(--color-primary)' }}>Enduring Commitment</span>.
        </h1>

        <p
          style={{
            fontSize: '18px',
            color: 'var(--color-text-secondary)',
            lineHeight: '1.65',
            maxWidth: '680px',
          }}
        >
          Amoria moves beyond endless swiping. Every member is verified, introductions are
          algorithmically curated by 5-pillar compatibility, and privacy is protected by default.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', justifyContent: 'center', marginTop: '12px' }}>
          <NavLink to="/register">
            <PrimaryButton size="lg" icon={ArrowRight}>
              Begin Intentional Journey
            </PrimaryButton>
          </NavLink>
          <NavLink to="/login">
            <SecondaryButton size="lg">
              Member Sign In
            </SecondaryButton>
          </NavLink>
        </div>

        {/* Trust Badges */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '24px',
            marginTop: '36px',
            padding: '16px 24px',
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-full)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-subtle)',
            fontSize: '13px',
            color: 'var(--color-text-secondary)',
            fontWeight: '500',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <ShieldCheck size={16} color="var(--color-accent-gold)" /> Verified Member Dossiers
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Lock size={16} color="var(--color-primary)" /> Photo Shield Privacy
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Heart size={16} color="var(--color-primary)" /> Respect-Driven Introductions
          </span>
        </div>
      </section>

      {/* 3 Core Value Pillars */}
      <section
        style={{
          padding: '60px 24px',
          backgroundColor: '#FFFFFF',
          borderTop: '1px solid var(--color-border)',
          borderBottom: '1px solid var(--color-border)',
        }}
      >
        <div style={{ maxWidth: 'var(--container-max-width)', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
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
                <ShieldCheck size={24} />
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: '700' }}>Rigorous Verification</h3>
              <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: '1.6' }}>
                Every profile is subject to identity verification. Zero bots, zero fraudulent profiles, and strict safety guidelines enforced by human moderation.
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
            >
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: 'var(--radius-lg)',
                  backgroundColor: 'var(--color-accent-gold-soft)',
                  color: 'var(--color-accent-gold)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Sparkles size={24} />
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: '700' }}>5-Pillar Compatibility</h3>
              <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: '1.6' }}>
                Our proprietary algorithm computes compatibility across values, relationship timeline, communication style, lifestyle rhythm, and life vision.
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
                <Lock size={24} />
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: '700' }}>Photo Shield & Privacy</h3>
              <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: '1.6' }}>
                Choose who sees your private photos. Photo Shield keeps sensitive images blurred until you establish a mutual match and explicitly grant access.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section style={{ padding: '60px 24px', maxWidth: '860px', margin: '0 auto', textAlign: 'center' }}>
        <h2 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '12px' }}>
          How Amoria Works
        </h2>
        <p style={{ fontSize: '15px', color: 'var(--color-text-secondary)', marginBottom: '40px' }}>
          A deliberate journey focused on quality over quantity.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', textAlign: 'left' }}>
          <div
            style={{
              padding: '20px 24px',
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-border)',
              display: 'flex',
              gap: '18px',
              alignItems: 'flex-start',
            }}
          >
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'var(--color-primary)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: '700',
                fontSize: '14px',
                flexShrink: 0,
              }}
            >
              1
            </div>
            <div>
              <h4 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '4px' }}>
                Curate Your Intentional Dossier
              </h4>
              <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: '1.5' }}>
                Complete your profile with authentic relationship intentions, life values, and lifestyle preferences. Submit your verification credentials for reviewer approval.
              </p>
            </div>
          </div>

          <div
            style={{
              padding: '20px 24px',
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-border)',
              display: 'flex',
              gap: '18px',
              alignItems: 'flex-start',
            }}
          >
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'var(--color-primary)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: '700',
                fontSize: '14px',
                flexShrink: 0,
              }}
            >
              2
            </div>
            <div>
              <h4 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '4px' }}>
                Receive Daily Curated Introductions
              </h4>
              <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: '1.5' }}>
                Review high-resonance candidates filtered to exclude dealbreakers and ordered by genuine compatibility. Express interest with a personal note or pass with respect.
              </p>
            </div>
          </div>

          <div
            style={{
              padding: '20px 24px',
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-border)',
              display: 'flex',
              gap: '18px',
              alignItems: 'flex-start',
            }}
          >
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'var(--color-primary)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: '700',
                fontSize: '14px',
                flexShrink: 0,
              }}
            >
              3
            </div>
            <div>
              <h4 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '4px' }}>
                Connect in a Protected Space
              </h4>
              <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: '1.5' }}>
                When mutual interest is established, engage in real-time conversations in an authenticated, secure chat environment.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section
        style={{
          padding: '60px 24px',
          backgroundColor: '#FFFFFF',
          borderTop: '1px solid var(--color-border)',
          textAlign: 'center',
        }}
      >
        <div style={{ maxWidth: '600px', margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '18px' }}>
          <h2 style={{ fontSize: '26px', fontWeight: '700' }}>
            Ready for a Relationship that Lasts?
          </h2>
          <p style={{ fontSize: '15px', color: 'var(--color-text-secondary)', lineHeight: '1.6' }}>
            Join thousands of intentional members who are seeking enduring partnership, mutual respect, and emotional depth.
          </p>
          <NavLink to="/register">
            <PrimaryButton size="lg" icon={ArrowRight}>
              Create Your Account
            </PrimaryButton>
          </NavLink>
        </div>
      </section>

      {/* Footer */}
      <footer
        style={{
          marginTop: 'auto',
          padding: '32px 24px',
          backgroundColor: '#FCFBF9',
          borderTop: '1px solid var(--color-border)',
        }}
      >
        <div
          style={{
            maxWidth: 'var(--container-max-width)',
            margin: '0 auto',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            fontSize: '13px',
            color: 'var(--color-text-tertiary)',
          }}
        >
          <div>
            &copy; {new Date().getFullYear()} Amoria Technologies. All rights reserved.
          </div>
          <div style={{ display: 'flex', gap: '20px' }}>
            <NavLink to="/safety" style={{ color: 'var(--color-text-secondary)' }}>Safety Standards</NavLink>
            <NavLink to="/membership" style={{ color: 'var(--color-text-secondary)' }}>Membership</NavLink>
            <NavLink to="/login" style={{ color: 'var(--color-text-secondary)' }}>Member Portal</NavLink>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
