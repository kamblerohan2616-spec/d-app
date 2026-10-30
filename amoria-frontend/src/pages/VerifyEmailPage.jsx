import React, { useState, useEffect } from 'react';
import { NavLink, useSearchParams } from 'react-router-dom';
import { Mail, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import api from '../api/client';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';

export const VerifyEmailPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [status, setStatus] = useState(token ? 'verifying' : 'pending'); // 'verifying', 'success', 'failed', 'pending'
  const [errorMessage, setErrorMessage] = useState('');
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (token) {
      const verify = async () => {
        try {
          const res = await api.get(`/auth/verify-email?token=${token}`);
          if (res.success) {
            setStatus('success');
          } else {
            setStatus('failed');
            setErrorMessage(res.message || 'The verification link has expired or is invalid.');
          }
        } catch {
          setStatus('failed');
          setErrorMessage('Unable to reach verification service. Please retry.');
        }
      };
      verify();
    }
  }, [token]);

  useEffect(() => {
    let timer;
    if (cooldown > 0) {
      timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleResend = async () => {
    if (cooldown > 0) return;
    try {
      await api.post('/auth/resend-verification', {});
      setCooldown(60);
    } catch {
      // Soft fail
    }
  };

  return (
    <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '18px' }}>
      {status === 'verifying' && (
        <>
          <RefreshCw size={36} className="animate-spin" color="var(--color-primary)" />
          <h2 style={{ fontSize: '22px', fontWeight: '700' }}>Verifying Email Address</h2>
          <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)' }}>
            Confirming your cryptographic verification token...
          </p>
        </>
      )}

      {status === 'success' && (
        <>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--color-success-soft)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-success)',
            }}
          >
            <CheckCircle2 size={32} />
          </div>
          <h2 style={{ fontSize: '22px', fontWeight: '700' }}>Email Verified Successfully</h2>
          <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: '1.5' }}>
            Your email has been authenticated. You can now access your member dashboard.
          </p>
          <NavLink to="/meetups" style={{ marginTop: '8px' }}>
            <PrimaryButton size="md">Explore Meetups</PrimaryButton>
          </NavLink>
        </>
      )}

      {status === 'failed' && (
        <>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--color-danger-soft)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-danger)',
            }}
          >
            <AlertCircle size={32} />
          </div>
          <h2 style={{ fontSize: '22px', fontWeight: '700' }}>Verification Failed</h2>
          <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: '1.5' }}>
            {errorMessage}
          </p>
          <SecondaryButton
            onClick={handleResend}
            disabled={cooldown > 0}
            size="md"
          >
            {cooldown > 0 ? `Resend Available in ${cooldown}s` : 'Resend Verification Email'}
          </SecondaryButton>
        </>
      )}

      {status === 'pending' && (
        <>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--color-primary-soft)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-primary)',
            }}
          >
            <Mail size={28} />
          </div>
          <h2 style={{ fontSize: '22px', fontWeight: '700' }}>Verify Your Email</h2>
          <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: '1.6' }}>
            A confirmation link was sent to your registered email address. Please click the link to confirm your membership.
          </p>
          <SecondaryButton
            onClick={handleResend}
            disabled={cooldown > 0}
            size="sm"
          >
            {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend Email'}
          </SecondaryButton>
          <NavLink to="/meetups" style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '8px' }}>
            Continue to Meetups
          </NavLink>
        </>
      )}
    </div>
  );
};

export default VerifyEmailPage;
