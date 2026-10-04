import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Settings,
  User,
  Lock,
  Bell,
  Shield,
  LogOut,
  Save,
  CheckCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';

export const SettingsPage = () => {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [notificationPreferences, setNotificationPreferences] = useState({
    emailMatches: true,
    emailMessages: true,
    dailyDigest: true,
  });

  const handleLogout = async () => {
    await logout();
    toast.info('Signed out.');
    navigate('/login');
  };

  const handleSavePreferences = () => {
    toast.success('Preferences updated successfully.');
  };

  return (
    <div style={{ maxWidth: '780px', width: '100%', margin: '0 auto', padding: '16px 16px 40px 16px' }}>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '26px', fontWeight: '800' }}>Account Settings</h1>
        <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
          Configure your authentication credentials, notification preferences, and privacy parameters.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Account Details */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-card)',
            padding: '24px',
          }}
        >
          <h2 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '16px' }}>
            Account Credentials
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <span style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', textTransform: 'uppercase', fontWeight: '600' }}>
                Email Address
              </span>
              <div style={{ fontSize: '14px', fontWeight: '600', marginTop: '4px' }}>
                {user?.email}
              </div>
            </div>

            <div>
              <span style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', textTransform: 'uppercase', fontWeight: '600' }}>
                Membership Role
              </span>
              <div style={{ fontSize: '14px', fontWeight: '600', marginTop: '4px' }}>
                {user?.role === 'ROLE_SUPER_ADMIN' ? 'Super Administrator' : user?.role === 'ROLE_ADMIN' ? 'Administrator' : 'Verified Member'}
              </div>
            </div>
          </div>
        </div>

        {/* Notification Preferences */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-card)',
            padding: '24px',
          }}
        >
          <h2 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '16px' }}>
            Email Notifications
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
              <div>
                <div style={{ fontSize: '14px', fontWeight: '600' }}>Mutual Match Notifications</div>
                <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>Receive an alert when another member likes your dossier in return.</div>
              </div>
              <input
                type="checkbox"
                checked={notificationPreferences.emailMatches}
                onChange={(e) => setNotificationPreferences({ ...notificationPreferences, emailMatches: e.target.checked })}
                style={{ width: '18px', height: '18px' }}
              />
            </label>

            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
              <div>
                <div style={{ fontSize: '14px', fontWeight: '600' }}>New Message Notifications</div>
                <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>Receive an email digest when you have unread messages in an active chat.</div>
              </div>
              <input
                type="checkbox"
                checked={notificationPreferences.emailMessages}
                onChange={(e) => setNotificationPreferences({ ...notificationPreferences, emailMessages: e.target.checked })}
                style={{ width: '18px', height: '18px' }}
              />
            </label>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
              <PrimaryButton onClick={handleSavePreferences} size="sm">
                Save Notification Settings
              </PrimaryButton>
            </div>
          </div>
        </div>

        {/* Session Management */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-card)',
            padding: '24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: '700' }}>Sign Out from Session</h3>
            <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
              Clears local session tokens and disconnects real-time channels.
            </p>
          </div>

          <SecondaryButton onClick={handleLogout} icon={LogOut} size="sm" style={{ color: 'var(--color-danger)' }}>
            Sign Out
          </SecondaryButton>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
