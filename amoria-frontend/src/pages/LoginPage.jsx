import React, { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, AlertCircle, Phone, KeyRound } from 'lucide-react';
import authApi from '../api/authApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PrimaryButton } from '../components/ui/Buttons';

export const LoginPage = () => {
  const { login, loginWithOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const from = location.state?.from?.pathname || '/discover';
  const [authMode, setAuthMode] = useState('email'); // 'email' | 'otp'
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCooldown, setOtpCooldown] = useState(0);
  const [sendingOtp, setSendingOtp] = useState(false);

  const handleSendOtp = async () => {
    if (!phone.trim() || !phone.match(/^\+?[0-9]{10,15}$/)) {
      setErrorMsg('Please enter a valid 10-15 digit mobile phone number.');
      return;
    }
    setErrorMsg('');
    setSendingOtp(true);
    try {
      const res = await authApi.sendOtp(phone.trim());
      if (res.success) {
        setOtpSent(true);
        setOtpCooldown(60);
        toast.success('Verification code sent successfully.');
        const timer = setInterval(() => {
          setOtpCooldown((prev) => {
            if (prev <= 1) {
              clearInterval(timer);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      } else {
        setErrorMsg(res.message || 'Unable to send verification code.');
      }
    } catch {
      setErrorMsg('Network error requesting code.');
    } finally {
      setSendingOtp(false);
    }
  };

  const handleOtpLogin = async (e) => {
    e.preventDefault();
    if (!phone.trim() || !otp.trim()) {
      setErrorMsg('Please enter both mobile number and 6-digit verification code.');
      return;
    }
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await loginWithOtp(phone.trim(), otp.trim());
      if (res.success) {
        toast.success('Signed in successfully.');
        const userRoles = Array.isArray(res.user?.roles)
          ? res.user.roles
          : (typeof res.user?.role === 'string' ? [res.user.role] : []);
        const isUserAdmin =
          userRoles.includes('ROLE_ADMIN') ||
          userRoles.includes('ROLE_SUPER_ADMIN') ||
          res.user?.role === 'ROLE_ADMIN' ||
          res.user?.role === 'ROLE_SUPER_ADMIN';

        if (isUserAdmin) {
          navigate(from.startsWith('/admin') ? from : '/admin');
        } else {
          navigate(from.startsWith('/admin') ? '/discover' : from);
        }
      } else {
        setErrorMsg(res.message || 'Invalid or expired verification code.');
      }
    } catch {
      setErrorMsg('Authentication error. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim() || !password) {
      setErrorMsg('Please enter both email and password.');
      return;
    }

    setLoading(true);
    try {
      const res = await login(email.trim(), password);
      if (res.success) {
        toast.success("Welcome back to Let's Meet.");
        const userRoles = Array.isArray(res.user?.roles)
          ? res.user.roles
          : (typeof res.user?.role === 'string' ? [res.user.role] : []);
        const isUserAdmin =
          userRoles.includes('ROLE_ADMIN') ||
          userRoles.includes('ROLE_SUPER_ADMIN') ||
          res.user?.role === 'ROLE_ADMIN' ||
          res.user?.role === 'ROLE_SUPER_ADMIN';

        if (isUserAdmin) {
          navigate(from.startsWith('/admin') ? from : '/admin');
        } else {
          navigate(from.startsWith('/admin') ? '/discover' : from);
        }
      } else {
        setErrorMsg(res.message || 'Invalid email or password.');
      }
    } catch {
      setErrorMsg('An unexpected error occurred. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ textAlign: 'center', marginBottom: '8px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '6px' }}>
          Member Sign In
        </h2>
        <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)' }}>
          Enter your authenticated credentials to access your intentional introductions.
        </p>
      </div>

      {errorMsg && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px 14px',
            backgroundColor: 'var(--color-danger-soft)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--color-danger-border)',
            color: 'var(--color-danger)',
            fontSize: '13px',
          }}
        >
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Auth Mode Switcher */}
      <div style={{ display: 'flex', borderRadius: 'var(--radius-lg)', backgroundColor: 'var(--color-surface-subtle)', padding: '4px', gap: '4px' }}>
        <button
          type="button"
          onClick={() => { setAuthMode('email'); setErrorMsg(''); }}
          style={{
            flex: 1,
            padding: '8px 12px',
            borderRadius: 'var(--radius-md)',
            border: 'none',
            backgroundColor: authMode === 'email' ? '#FFFFFF' : 'transparent',
            color: authMode === 'email' ? 'var(--color-primary)' : 'var(--color-text-secondary)',
            fontWeight: authMode === 'email' ? '700' : '500',
            fontSize: '13px',
            cursor: 'pointer',
            boxShadow: authMode === 'email' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
          }}
        >
          Email & Password
        </button>
        <button
          type="button"
          onClick={() => { setAuthMode('otp'); setErrorMsg(''); }}
          style={{
            flex: 1,
            padding: '8px 12px',
            borderRadius: 'var(--radius-md)',
            border: 'none',
            backgroundColor: authMode === 'otp' ? '#FFFFFF' : 'transparent',
            color: authMode === 'otp' ? 'var(--color-primary)' : 'var(--color-text-secondary)',
            fontWeight: authMode === 'otp' ? '700' : '500',
            fontSize: '13px',
            cursor: 'pointer',
            boxShadow: authMode === 'otp' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
          }}
        >
          Mobile OTP
        </button>
      </div>

      {authMode === 'otp' ? (
        <form onSubmit={handleOtpLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
              Mobile Phone Number
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <div style={{ position: 'relative', flex: 1 }}>
                <Phone
                  size={18}
                  style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-tertiary)' }}
                />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  disabled={loading || sendingOtp}
                  style={{
                    width: '100%',
                    height: '48px',
                    padding: '0 16px 0 42px',
                    fontSize: '14px',
                    border: '1.5px solid var(--color-border)',
                    borderRadius: 'var(--radius-lg)',
                    backgroundColor: '#FFFFFF',
                    color: 'var(--color-text-primary)',
                    outline: 'none',
                  }}
                />
              </div>
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={sendingOtp || otpCooldown > 0}
                style={{
                  padding: '0 16px',
                  borderRadius: 'var(--radius-lg)',
                  border: '1.5px solid var(--color-border)',
                  backgroundColor: otpCooldown > 0 ? 'var(--color-surface-subtle)' : 'var(--color-primary-soft)',
                  color: otpCooldown > 0 ? 'var(--color-text-tertiary)' : 'var(--color-primary)',
                  fontSize: '13px',
                  fontWeight: '600',
                  cursor: (sendingOtp || otpCooldown > 0) ? 'not-allowed' : 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                {sendingOtp ? 'Sending...' : otpCooldown > 0 ? `Wait ${otpCooldown}s` : 'Send OTP'}
              </button>
            </div>
          </div>

          {otpSent && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
                6-Digit Verification Code
              </label>
              <div style={{ position: 'relative' }}>
                <KeyRound
                  size={18}
                  style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-tertiary)' }}
                />
                <input
                  type="text"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="123456"
                  disabled={loading}
                  style={{
                    width: '100%',
                    height: '48px',
                    padding: '0 16px 0 42px',
                    fontSize: '16px',
                    letterSpacing: '4px',
                    fontWeight: '700',
                    border: '1.5px solid var(--color-border)',
                    borderRadius: 'var(--radius-lg)',
                    backgroundColor: '#FFFFFF',
                    color: 'var(--color-text-primary)',
                    outline: 'none',
                  }}
                />
              </div>
            </div>
          )}

          <PrimaryButton
            type="submit"
            disabled={loading || !otpSent}
            loading={loading}
            fullWidth
            size="lg"
          >
            Verify & Sign In
          </PrimaryButton>
        </form>
      ) : (
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Email Field */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
            Email Address
          </label>
          <div style={{ position: 'relative' }}>
            <Mail
              size={18}
              style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-tertiary)' }}
            />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              autoComplete="email"
              required
              disabled={loading}
              style={{
                width: '100%',
                height: '48px',
                padding: '0 16px 0 42px',
                fontSize: '14px',
                border: '1.5px solid var(--color-border)',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: '#FFFFFF',
                color: 'var(--color-text-primary)',
                outline: 'none',
              }}
            />
          </div>
        </div>

        {/* Password Field */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
              Password
            </label>
            <NavLink
              to="/forgot-password"
              style={{ fontSize: '12px', color: 'var(--color-primary)', fontWeight: '500' }}
            >
              Forgot password?
            </NavLink>
          </div>
          <div style={{ position: 'relative' }}>
            <Lock
              size={18}
              style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-tertiary)' }}
            />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              required
              disabled={loading}
              style={{
                width: '100%',
                height: '48px',
                padding: '0 44px 0 42px',
                fontSize: '14px',
                border: '1.5px solid var(--color-border)',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: '#FFFFFF',
                color: 'var(--color-text-primary)',
                outline: 'none',
              }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: 'absolute',
                right: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--color-text-tertiary)',
                display: 'flex',
                alignItems: 'center',
                padding: '4px',
              }}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <PrimaryButton
          type="submit"
          loading={loading}
          disabled={loading}
          fullWidth
          size="md"
          style={{ marginTop: '8px' }}
        >
          Sign In
        </PrimaryButton>
      </form>
      )}

      <div style={{ textAlign: 'center', fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
        Don’t have an account?{' '}
        <NavLink to="/register" style={{ color: 'var(--color-primary)', fontWeight: '600' }}>
          Apply for Membership
        </NavLink>
      </div>
    </div>
  );
};

export default LoginPage;
