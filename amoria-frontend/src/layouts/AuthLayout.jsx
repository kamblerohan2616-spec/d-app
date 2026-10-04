import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';

export const AuthLayout = () => {
  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--color-canvas)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Minimal Header */}
      <header
        style={{
          padding: '24px 32px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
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
            maxWidth: '440px',
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-card)',
            padding: '36px 32px',
          }}
        >
          <Outlet />
        </div>
      </main>

      {/* Footer */}
      <footer
        style={{
          padding: '20px',
          textAlign: 'center',
          fontSize: '12px',
          color: 'var(--color-text-tertiary)',
        }}
      >
        <span>&copy; {new Date().getFullYear()} Amoria. Dedicated to committed relationships & emotional safety.</span>
      </footer>
    </div>
  );
};

export default AuthLayout;
