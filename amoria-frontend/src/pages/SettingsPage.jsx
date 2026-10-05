import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Settings,
  User,
  Lock,
  Bell,
  Shield,
  LogOut,
  Save,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';
import { ConfirmationDialog } from '../components/ui/Overlays';
import notificationApi from '../api/notificationApi';
import profileApi from '../api/profileApi';

export const SettingsPage = () => {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [notificationPreferences, setNotificationPreferences] = useState({
    matchNotifications: true,
    messageNotifications: true,
    likeNotifications: true,
    verificationNotifications: true,
    marketingNotifications: false,
  });
  const [loadingNotifs, setLoadingNotifs] = useState(true);
  const [savingNotifs, setSavingNotifs] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchNotificationPreferences();
  }, []);

  const fetchNotificationPreferences = async () => {
    try {
      setLoadingNotifs(true);
      const res = await notificationApi.getPreferences();
      if (res && res.data) {
        setNotificationPreferences({
          matchNotifications: res.data.matchNotifications ?? true,
          messageNotifications: res.data.messageNotifications ?? true,
          likeNotifications: res.data.likeNotifications ?? true,
          verificationNotifications: res.data.verificationNotifications ?? true,
          marketingNotifications: res.data.marketingNotifications ?? false,
        });
      }
    } catch {
      // Use defaults if unavailable
    } finally {
      setLoadingNotifs(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    toast.info('Signed out.');
    navigate('/login');
  };

  const handleSavePreferences = async (e) => {
    e.preventDefault();
    try {
      setSavingNotifs(true);
      await notificationApi.updatePreferences(notificationPreferences);
      toast.success('Notification preferences updated and saved.');
    } catch (err) {
      toast.error('Failed to update notification preferences: ' + (err.message || 'Error'));
    } finally {
      setSavingNotifs(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      setDeleting(true);
      await profileApi.deleteAccount();
      await logout();
      toast.info('Your Amoria account and personal records have been completely anonymized and removed.');
      navigate('/');
    } catch (err) {
      toast.error('Could not delete account: ' + (err.message || 'Error'));
    } finally {
      setDeleting(false);
      setDeleteModalOpen(false);
    }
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
            Notification Channels
          </h2>

          <form onSubmit={handleSavePreferences} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
              <div>
                <div style={{ fontSize: '14px', fontWeight: '600' }}>Mutual Match Notifications</div>
                <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>Receive an alert when mutual connection is established.</div>
              </div>
              <input
                type="checkbox"
                checked={notificationPreferences.matchNotifications}
                onChange={(e) => setNotificationPreferences({ ...notificationPreferences, matchNotifications: e.target.checked })}
                style={{ width: '18px', height: '18px' }}
              />
            </label>

            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
              <div>
                <div style={{ fontSize: '14px', fontWeight: '600' }}>Chat & Message Notifications</div>
                <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>Receive alerts when you receive new messages from active connections.</div>
              </div>
              <input
                type="checkbox"
                checked={notificationPreferences.messageNotifications}
                onChange={(e) => setNotificationPreferences({ ...notificationPreferences, messageNotifications: e.target.checked })}
                style={{ width: '18px', height: '18px' }}
              />
            </label>

            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
              <div>
                <div style={{ fontSize: '14px', fontWeight: '600' }}>Interest & Like Alerts</div>
                <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>Receive alerts when someone expresses interest in your intentional profile.</div>
              </div>
              <input
                type="checkbox"
                checked={notificationPreferences.likeNotifications}
                onChange={(e) => setNotificationPreferences({ ...notificationPreferences, likeNotifications: e.target.checked })}
                style={{ width: '18px', height: '18px' }}
              />
            </label>

            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
              <div>
                <div style={{ fontSize: '14px', fontWeight: '600' }}>Identity Verification Updates</div>
                <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>Notifications regarding trust review and identity verification status.</div>
              </div>
              <input
                type="checkbox"
                checked={notificationPreferences.verificationNotifications}
                onChange={(e) => setNotificationPreferences({ ...notificationPreferences, verificationNotifications: e.target.checked })}
                style={{ width: '18px', height: '18px' }}
              />
            </label>

            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
              <div>
                <div style={{ fontSize: '14px', fontWeight: '600' }}>Mindful Dating Insights & Events</div>
                <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>Occasional newsletters on relationship science and community salons.</div>
              </div>
              <input
                type="checkbox"
                checked={notificationPreferences.marketingNotifications}
                onChange={(e) => setNotificationPreferences({ ...notificationPreferences, marketingNotifications: e.target.checked })}
                style={{ width: '18px', height: '18px' }}
              />
            </label>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
              <PrimaryButton type="submit" disabled={savingNotifs} size="sm">
                {savingNotifs ? 'Saving...' : 'Save Notification Settings'}
              </PrimaryButton>
            </div>
          </form>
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

        {/* Danger Zone: Permanent Account Deletion */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid #FFCDD2',
            boxShadow: 'var(--shadow-card)',
            padding: '24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
          }}
        >
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--color-danger, #E53935)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertTriangle size={18} />
              Permanent Account Deletion
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
              Irreversibly delete your account, personal dossier, photos, and match history. All active sessions will be revoked.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setDeleteModalOpen(true)}
            style={{
              padding: '8px 16px',
              backgroundColor: '#FFEBEE',
              color: 'var(--color-danger, #E53935)',
              border: '1px solid #FFCDD2',
              borderRadius: 'var(--radius-md)',
              fontWeight: '600',
              fontSize: '13px',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            Delete Account
          </button>
        </div>
      </div>

      <ConfirmationDialog
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDeleteAccount}
        title="Permanently Delete Account?"
        description="This action is irreversible. All your profile information, photos, preferences, and conversations will be permanently deleted and cannot be recovered."
        confirmText={deleting ? 'Deleting...' : 'Delete My Account'}
        isDanger
      />
    </div>
  );
};

export default SettingsPage;