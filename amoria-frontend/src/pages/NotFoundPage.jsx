import React from 'react';
import { NavLink } from 'react-router-dom';
import { Compass, ArrowLeft } from 'lucide-react';
import { PrimaryButton } from '../components/ui/Buttons';

export const NotFoundPage = () => {
  return (
    <div
      style={{
        minHeight: '75vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '40px 20px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-2xl)',
          border: '1.5px solid var(--color-border)',
          boxShadow: 'var(--shadow-card)',
          padding: '44px 32px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '16px',
        }}
      >
        <div
          style={{
            width: '72px',
            height: '72px',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'var(--color-primary-soft)',
            color: 'var(--color-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 18px rgba(184, 50, 79, 0.20)',
          }}
        >
          <Compass size={36} />
        </div>

        <div>
          <span style={{ fontSize: '12px', fontWeight: '800', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-primary)' }}>
            Error 404
          </span>
          <h1 style={{ fontSize: '26px', fontWeight: '800', color: 'var(--color-text-primary)', marginTop: '4px' }}>
            Destination Uncharted
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginTop: '8px', lineHeight: '1.6' }}>
            The page you are looking for has been moved or does not exist in the intentional courtship journey.
          </p>
        </div>

        <NavLink to="/discover" style={{ width: '100%', maxWidth: '280px', marginTop: '8px' }}>
          <PrimaryButton fullWidth size="md" icon={ArrowLeft}>
            Return to Discover
          </PrimaryButton>
        </NavLink>
      </div>
    </div>
  );
};

export default NotFoundPage;
