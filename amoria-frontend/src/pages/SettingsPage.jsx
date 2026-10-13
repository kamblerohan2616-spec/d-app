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
  Globe,
  Sliders,
  CheckCircle2,
  Scale,
  FileText
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PrimaryButton, SecondaryButton, DangerButton } from '../components/ui/Buttons';
import { ConfirmationDialog } from '../components/ui/Overlays';
import { Toggle } from '../components/ui/FormControls';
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
  const [privacySettings, setPrivacySettings] = useState({
    profileVisibility: 'EVERYONE',
    incognitoMode: false,
    hideOnlineStatus: false,
    hideLastActive: false,
    hideDistance: false,
    hideAge: false,
    hideProfession: false,
    messagePermission: 'EVERYONE',
    readReceipts: true,
    typingIndicator: true,
    visitorTracking: true,
  });
  const [savingPrivacy, setSavingPrivacy] = useState(false);

  const fetchPrivacySettings = async () => {
    try {
      const res = await profileApi.getMyProfile();
      if (res.success && res.data && res.data.preferences) {
        const p = res.data.preferences;
        setPrivacySettings({
          profileVisibility: p.profileVisibility || 'EVERYONE',
          incognitoMode: Boolean(p.incognitoMode),
          hideOnlineStatus: Boolean(p.hideOnlineStatus),
          hideLastActive: Boolean(p.hideLastActive),
          hideDistance: Boolean(p.hideDistance),
          hideAge: Boolean(p.hideAge),
          hideProfession: Boolean(p.hideProfession),
          messagePermission: p.messagePermission || 'EVERYONE',
          readReceipts: p.readReceipts !== false,
          typingIndicator: p.typingIndicator !== false,
          visitorTracking: p.visitorTracking !== false,
        });
      }
    } catch {
      // Non-critical
    }
  };

  const handleSavePrivacy = async () => {
    setSavingPrivacy(true);
    try {
      const res = await profileApi.updatePreferences(privacySettings);
      if (res.success) {
        toast.success('Privacy & Visibility settings updated.');
      } else {
        toast.error(res.message || 'Failed to update privacy settings.');
      }
    } catch {
      toast.error('Network error updating privacy settings.');
    } finally {
      setSavingPrivacy(false);
    }
  };
  const [loadingPrefs, setLoadingPrefs] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);

  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchNotificationPreferences();
    fetchPrivacySettings();
  }, []);

  const fetchNotificationPreferences = async () => {
    setLoadingPrefs(true);
    try {
      const res = await notificationApi.getPreferences();
      if (res.success && res.data) {
        setNotificationPreferences(res.data);
      }
    } catch {
      // Soft fail
    } finally {
      setLoadingPrefs(false);
    }
  };

  const handleTogglePref = (key) => {
    setNotificationPreferences((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSavePreferences = async () => {
    setSavingPrefs(true);
    try {
      const res = await notificationApi.updatePreferences(notificationPreferences);
      if (res.success) {
        toast.success('Notification preferences updated.');
      } else {
        toast.error(res.message || 'Failed to update preferences.');
      }
    } catch {
      toast.error('Network error updating preferences.');
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      setDeleting(true);
      await profileApi.deleteAccount();
      await logout();
      toast.info("Your Let's Meet account and personal records have been completely anonymized and removed.");
      navigate('/');
    } catch (err) {
      toast.error('Could not delete account: ' + (err.message || 'Network error'));
    } finally {
      setDeleting(false);
      setDeleteModalOpen(false);
    }
  };

  return (
    <div style={{ maxWidth: '840px', width: '100%', margin: '0 auto', padding: '24px 16px 80px 16px' }}>
      {/* Header */}
      <div style={{
        marginBottom: '32px',
        paddingBottom: '20px',
        borderBottom: '1px solid var(--color-border)'
      }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--color-primary)', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px' }}>
          <Settings size={15} />
          <span>Account & Preferences</span>
        </div>
        <h1 style={{ fontSize: '28px', fontWeight: '700', color: 'var(--color-text-primary)', fontFamily: 'var(--font-brand)', margin: 0 }}>
          Settings
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginTop: '6px', margin: 0 }}>
          Manage your account security, notification delivery, language, and membership privacy.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
        {/* Profile & Membership Overview Card */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--color-border)',
          boxShadow: 'var(--shadow-card)',
          padding: '24px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{
              width: '54px',
              height: '54px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--color-primary-soft)',
              color: 'var(--color-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: '700',
              fontSize: '20px',
              flexShrink: 0
            }}>
              {user?.firstName ? user.firstName.charAt(0) : 'A'}
            </div>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--color-text-primary)', margin: 0 }}>
                {user?.firstName ? `${user.firstName} ${user.lastName || ''}` : "Let's Meet Member"}
              </h3>
              <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '2px', margin: 0 }}>
                {user?.email}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <SecondaryButton onClick={() => navigate('/profile')} size="sm">
              Edit Profile
            </SecondaryButton>
            <SecondaryButton onClick={() => navigate('/membership')} size="sm">
              Membership
            </SecondaryButton>
          </div>
        </div>

        {/* Notification Delivery Preferences */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--color-border)',
          boxShadow: 'var(--shadow-card)',
          padding: '24px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <Bell size={20} style={{ color: 'var(--color-primary)' }} />
            <div>
              <h3 style={{ fontSize: '17px', fontWeight: '700', color: 'var(--color-text-primary)', margin: 0 }}>
                Notification Preferences
              </h3>
              <span style={{ fontSize: '12px', color: 'var(--color-text-tertiary)' }}>
                Choose which courtship activities notify you in real-time.
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[
              { key: 'matchNotifications', label: 'Mutual Match & Introduction Alerts', desc: 'Notify when both members express alignment.' },
              { key: 'messageNotifications', label: 'Direct Messages & Chat', desc: 'Notify when you receive private correspondence.' },
              { key: 'likeNotifications', label: 'Curated Interest & Visitors', desc: 'Notify when someone likes or requests photo access.' },
              { key: 'verificationNotifications', label: 'Identity Verification Updates', desc: 'Updates on your trust and badge status.' },
            ].map(item => (
              <div
                key={item.key}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-lg)',
                  backgroundColor: 'var(--color-surface-subtle)',
                  border: '1px solid var(--color-border)'
                }}
              >
                <div>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
                    {item.label}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                    {item.desc}
                  </div>
                </div>

                <Toggle
                  checked={Boolean(notificationPreferences[item.key])}
                  onChange={() => handleTogglePref(item.key)}
                />
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
            <PrimaryButton onClick={handleSavePreferences} disabled={savingPrefs}>
              {savingPrefs ? 'Saving...' : 'Save Notification Preferences'}
            </PrimaryButton>
          </div>
        </div>

        {/* Privacy & Member Visibility */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--color-border)',
          boxShadow: 'var(--shadow-card)',
          padding: '24px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <Lock size={20} style={{ color: 'var(--color-primary)' }} />
            <div>
              <h3 style={{ fontSize: '17px', fontWeight: '700', color: 'var(--color-text-primary)', margin: 0 }}>
                Privacy & Discreet Visibility
              </h3>
              <span style={{ fontSize: '12px', color: 'var(--color-text-tertiary)' }}>
                Granular controls over how and when other members view your presence.
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {[
              {
                key: 'incognitoMode',
                label: 'Incognito Browsing',
                desc: 'Browse dossiers anonymously; only members you like can view your profile.'
              },
              {
                key: 'hideOnlineStatus',
                label: 'Discreet Online Presence',
                desc: 'Hide the green active indicator from discovery and chat.'
              },
              {
                key: 'readReceipts',
                label: 'Message Read Receipts',
                desc: 'Allow your mutual connections to see when you have viewed their letters.'
              },
              {
                key: 'typingIndicator',
                label: 'Real-time Typing Status',
                desc: 'Show when you are composing a thoughtful message.'
              },
              {
                key: 'visitorTracking',
                label: 'Dossier Visitor Tracking',
                desc: 'Record and review high-intent visitors who inspect your profile.'
              },
            ].map((item) => (
              <div
                key={item.key}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-lg)',
                  backgroundColor: 'var(--color-surface-subtle)',
                  border: '1px solid var(--color-border)'
                }}
              >
                <div>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
                    {item.label}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                    {item.desc}
                  </div>
                </div>

                <Toggle
                  checked={Boolean(privacySettings[item.key])}
                  onChange={() => setPrivacySettings((p) => ({ ...p, [item.key]: !p[item.key] }))}
                />
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
            <PrimaryButton onClick={handleSavePrivacy} disabled={savingPrivacy}>
              {savingPrivacy ? 'Saving...' : 'Save Privacy Settings'}
            </PrimaryButton>
          </div>
        </div>

        {/* Quick Links / Center */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '16px'
        }}>
          <div
            onClick={() => navigate('/questionnaire')}
            style={{
              padding: '20px',
              borderRadius: 'var(--radius-lg)',
              backgroundColor: '#FFFFFF',
              border: '1px solid var(--color-border)',
              cursor: 'pointer',
              boxShadow: 'var(--shadow-subtle)'
            }}
          >
            <Sliders size={20} style={{ color: 'var(--color-primary)', marginBottom: '8px' }} />
            <h4 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--color-text-primary)', margin: 0 }}>
              Relationship Questionnaire
            </h4>
            <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '4px', margin: 0 }}>
              Refine your values, lifestyle, and communication preferences.
            </p>
          </div>

          <div
            onClick={() => navigate('/safety')}
            style={{
              padding: '20px',
              borderRadius: 'var(--radius-lg)',
              backgroundColor: '#FFFFFF',
              border: '1px solid var(--color-border)',
              cursor: 'pointer',
              boxShadow: 'var(--shadow-subtle)'
            }}
          >
            <Shield size={20} style={{ color: 'var(--color-primary)', marginBottom: '8px' }} />
            <h4 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--color-text-primary)', margin: 0 }}>
              Safety & Blocked Users
            </h4>
            <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '4px', margin: 0 }}>
              Manage discreet blocks and review safety protocols.
            </p>
          </div>

          <div
            onClick={() => navigate('/legal')}
            style={{
              padding: '20px',
              borderRadius: 'var(--radius-lg)',
              backgroundColor: '#FFFFFF',
              border: '1px solid var(--color-border)',
              cursor: 'pointer',
              boxShadow: 'var(--shadow-subtle)'
            }}
          >
            <Scale size={20} style={{ color: 'var(--color-primary)', marginBottom: '8px' }} />
            <h4 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--color-text-primary)', margin: 0 }}>
              Legal Centre & Policies
            </h4>
            <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '4px', margin: 0 }}>
              Review Terms, Privacy Policy, and Refund Terms.
            </p>
          </div>

          <div
            onClick={() => navigate('/grievance')}
            style={{
              padding: '20px',
              borderRadius: 'var(--radius-lg)',
              backgroundColor: '#FFFFFF',
              border: '1px solid var(--color-border)',
              cursor: 'pointer',
              boxShadow: 'var(--shadow-subtle)'
            }}
          >
            <FileText size={20} style={{ color: 'var(--color-accent-gold-text, #8A6822)', marginBottom: '8px' }} />
            <h4 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--color-text-primary)', margin: 0 }}>
              Grievance Redressal
            </h4>
            <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '4px', margin: 0 }}>
              Statutory officer contact and formal dispute filing.
            </p>
          </div>
        </div>

        {/* Danger Zone: Account Removal */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid rgba(224, 49, 49, 0.25)',
          boxShadow: 'var(--shadow-card)',
          padding: '24px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <AlertTriangle size={20} style={{ color: 'var(--color-danger)' }} />
            <h3 style={{ fontSize: '17px', fontWeight: '700', color: 'var(--color-danger)', margin: 0 }}>
              Account Termination
            </h3>
          </div>
          <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginBottom: '18px', lineHeight: 1.5 }}>
            Deleting your account will permanently anonymize your profile, matches, messages, and date records in compliance with privacy regulations.
          </p>

          <DangerButton onClick={() => setDeleteModalOpen(true)}>
            Delete Account
          </DangerButton>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDeleteAccount}
        title="Delete Your Account?"
        message="This action is permanent and cannot be undone. All your matches, conversations, and personal profile information will be permanently erased."
        confirmLabel={deleting ? 'Deleting...' : 'Permanently Delete'}
        variant="danger"
      />
    </div>
  );
};

export default SettingsPage;
