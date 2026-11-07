import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, KeyRound } from 'lucide-react';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';
import { useAuth } from '../context/AuthContext';

export const UnauthorizedPage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleReturnToMember = () => {
    navigate('/discover');
  };

  const handleSwitchToAdmin = async () => {
    await logout();
    navigate('/login', { state: { from: '/admin' } });
  };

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
      <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', maxWidth: '440px', lineHeight: '1.5', marginBottom: '16px' }}>
        You do not possess the administrative privileges required to view this area.
      </p>

      {user?.email && (
        <div
          style={{
            fontSize: '13px',
            color: 'var(--color-text-secondary)',
            marginBottom: '24px',
            backgroundColor: 'rgba(0,0,0,0.03)',
            border: '1px solid var(--color-border)',
            padding: '8px 16px',
            borderRadius: 'var(--radius-full)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <span>Currently signed in as:</span>
          <strong style={{ color: 'var(--color-text-primary)' }}>{user.email}</strong>
          <span
            style={{
              fontSize: '11px',
              background: 'rgba(184, 50, 79, 0.1)',
              color: 'var(--color-primary)',
              padding: '2px 8px',
              borderRadius: '10px',
              textTransform: 'uppercase',
              fontWeight: '700',
            }}
          >
            Member
          </span>
        </div>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center' }}>
        <PrimaryButton size="md" icon={KeyRound} onClick={handleSwitchToAdmin}>
          Sign In with Admin Account
        </PrimaryButton>

        <SecondaryButton size="md" icon={ArrowLeft} onClick={handleReturnToMember}>
          Return to Member Area
        </SecondaryButton>
      </div>
    </div>
  );
};

export default UnauthorizedPage;
