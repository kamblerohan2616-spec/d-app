import React from 'react';
import { NavLink } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { PrimaryButton } from '../components/ui/Buttons';

export const UnauthorizedPage = () => {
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
          backgroundColor: 'var(--color-danger-soft)',
          color: 'var(--color-danger)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '16px',
        }}
      >
        <ShieldAlert size={32} />
      </div>

      <h1 style={{ fontSize: '32px', fontWeight: '800', marginBottom: '8px' }}>403</h1>
      <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '10px' }}>Access Restricted</h2>
      <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', maxWidth: '420px', lineHeight: '1.5', marginBottom: '24px' }}>
        You do not possess the administrative privileges required to view this area.
      </p>

      <NavLink to="/discover">
        <PrimaryButton size="md" icon={ArrowLeft}>
          Return to Member Area
        </PrimaryButton>
      </NavLink>
    </div>
  );
};

export default UnauthorizedPage;
