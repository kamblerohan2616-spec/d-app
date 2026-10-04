import React from 'react';
import { NavLink } from 'react-router-dom';
import { Compass, ArrowLeft } from 'lucide-react';
import { PrimaryButton } from '../components/ui/Buttons';

export const NotFoundPage = () => {
  return (
    <div
      style={{
        minHeight: '80vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '32px 20px',
      }}
    >
      <div
        style={{
          width: '64px',
          height: '64px',
          borderRadius: 'var(--radius-full)',
          backgroundColor: 'var(--color-primary-soft)',
          color: 'var(--color-primary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '16px',
        }}
      >
        <Compass size={32} />
      </div>

      <h1 style={{ fontSize: '32px', fontWeight: '800', marginBottom: '8px' }}>404</h1>
      <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '10px' }}>Dossier Unavailable</h2>
      <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', maxWidth: '420px', lineHeight: '1.5', marginBottom: '24px' }}>
        The destination you requested does not exist or may have been archived.
      </p>

      <NavLink to="/discover">
        <PrimaryButton size="md" icon={ArrowLeft}>
          Return to Introductions
        </PrimaryButton>
      </NavLink>
    </div>
  );
};

export default NotFoundPage;
