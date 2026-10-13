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
          <img src="/favicon.svg" alt="Let's Meet" style={{ height: '34px', width: '34px' }} />
          <span
            style={{
              fontFamily: 'var(--font-family-brand)',
              fontSize: '24px',
              fontWeight: '800',
              letterSpacing: '-0.02em',
              background: 'linear-gradient(135deg, #FF6B35, #FF3CAC, #A855F7)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            Let's Meet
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
        <span>&copy; {new Date().getFullYear()} Let's Meet Platform. Dedicated to intentional relationships & emotional integrity.</span>
      </footer>
    </div>
  );
};

export default AuthLayout;
