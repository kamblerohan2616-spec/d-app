import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/adminApi';
import { useToast } from '../../context/ToastContext';
import { PrimaryButton } from '../../components/ui/Buttons';
import { Settings, Shield, Globe, Sliders } from 'lucide-react';

export const AdminSettingsPage = () => {
  const toast = useToast();
  const [settings, setSettings] = useState({
    platform_name: 'Let's Meet',
    currency: 'INR',
    currency_symbol: '₹',
    min_member_age: '21',
    daily_free_likes: '10',
    require_identity_verification: 'false',
    maintenance_mode: 'false',
    concierge_email: 'concierge@Let's Meet.com',
    safety_auto_moderation: 'ACTIVE',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getSettings();
      if (res && res.data) {
        setSettings((prev) => ({ ...prev, ...res.data }));
      }
    } catch (err) {
      toast.error('Failed to load system settings: ' + (err.message || 'Server error'));
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await adminApi.updateSettings(settings);
      if (res && res.data) {
        setSettings((prev) => ({ ...prev, ...res.data }));
      }
      toast.success('Platform configurations updated and logged in security audit.');
    } catch (err) {
      toast.error('Failed to save settings: ' + (err.message || 'Unauthorized'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '32px', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
        Loading platform parameters...
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '24px 16px' }}>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--color-text-primary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Settings size={26} color="var(--color-primary)" />
          Platform Operational Settings
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
          Configure live system parameters, member safety guardrails, and platform standards. All changes are logged to the Super Admin audit journal.
        </p>
      </div>

      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* General Brand & Currency */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--color-border)',
          padding: '20px',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <h2 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Globe size={18} color="var(--color-primary)" />
            General & Currency Standards
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Platform Name</label>
              <input
                type="text"
                value={settings.platform_name || ''}
                onChange={(e) => handleChange('platform_name', e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '14px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Configured Currency</label>
              <input
                type="text"
                value={settings.currency || 'INR'}
                onChange={(e) => handleChange('currency', e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '14px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Currency Symbol</label>
              <input
                type="text"
                value={settings.currency_symbol || '₹'}
                onChange={(e) => handleChange('currency_symbol', e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '14px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Support Concierge Email</label>
              <input
                type="email"
                value={settings.concierge_email || ''}
                onChange={(e) => handleChange('concierge_email', e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '14px' }}
              />
            </div>
          </div>
        </div>

        {/* Discovery & Membership Guardrails */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--color-border)',
          padding: '20px',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <h2 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sliders size={18} color="var(--color-primary)" />
            Matching & Interaction Limits
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Minimum Member Age</label>
              <input
                type="number"
                min="18"
                max="99"
                value={settings.min_member_age || '21'}
                onChange={(e) => handleChange('min_member_age', e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '14px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Daily Free Likes (Standard Tier)</label>
              <input
                type="number"
                min="1"
                max="100"
                value={settings.daily_free_likes || '10'}
                onChange={(e) => handleChange('daily_free_likes', e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '14px' }}
              />
            </div>
          </div>
        </div>

        {/* Safety & Moderation Controls */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--color-border)',
          padding: '20px',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <h2 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Shield size={18} color="var(--color-primary)" />
            Trust, Safety & Verification
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={settings.require_identity_verification === 'true'}
                onChange={(e) => handleChange('require_identity_verification', e.target.checked ? 'true' : 'false')}
                style={{ width: '18px', height: '18px' }}
              />
              <span>Require Identity Verification to activate mutual matching</span>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={settings.maintenance_mode === 'true'}
                onChange={(e) => handleChange('maintenance_mode', e.target.checked ? 'true' : 'false')}
                style={{ width: '18px', height: '18px' }}
              />
              <span style={{ color: settings.maintenance_mode === 'true' ? 'var(--color-danger, #E53935)' : 'inherit' }}>
                Maintenance Mode (Restricts new logins and registrations)
              </span>
            </label>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
          <PrimaryButton type="submit" disabled={saving} size="lg">
            {saving ? 'Updating Configurations...' : 'Save System Settings'}
          </PrimaryButton>
        </div>
      </form>
    </div>
  );
};

export default AdminSettingsPage;