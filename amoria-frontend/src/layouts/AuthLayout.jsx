import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';

export const AuthLayout = () => {
  return (
    <div
      style={{
        minHeight: '100vh',
        minHeight: '100dvh',
        background: 'radial-gradient(ellipse at 50% 8%, #FFF0F3 0%, var(--color-canvas) 65%)',
        backgroundColor: 'var(--color-canvas)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Minimal Luxury Header */}
      <header
        style={{
          padding: '24px 32px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          maxWidth: 'var(--container-max-width)',
          width: '100%',
          margin: '0 auto',
        }}
      >
        <NavLink
          to="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            textDecoration: 'none',
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-family-brand)',
              fontSize: '26px',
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
              fontWeight: '700',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: 'var(--color-accent-gold-text)',
              backgroundColor: 'var(--color-accent-gold-soft)',
              padding: '3px 10px',
              borderRadius: 'var(--radius-full)',
              border: '1px solid var(--color-accent-gold-border)',
            }}
          >
            Intentional
          </span>
        </NavLink>
      </header>

      {/* Centered Auth Card Container */}
      <main
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px 16px 48px 16px',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: '460px',
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-2xl)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-modal)',
            padding: '36px 32px',
            position: 'relative',
            overflow: 'hidden',
          }}
          className="animate-scale-in"
        >
          {/* Subtle top romantic border gradient */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '4px',
              background: 'var(--gradient-romantic)',
            }}
          />
          <Outlet />
        </div>
      </main>

      {/* Footer */}
      <footer
        style={{
          padding: '24px 20px',
          textAlign: 'center',
          fontSize: '12.5px',
          color: 'var(--color-text-tertiary)',
        }}
      >
        <span>&copy; {new Date().getFullYear()} Amoria Platform. Dedicated to intentional relationships & emotional integrity.</span>
      </footer>
    </div>
  );
};

export default AuthLayout;
