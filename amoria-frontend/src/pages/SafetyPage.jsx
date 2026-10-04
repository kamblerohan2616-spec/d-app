import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Ban,
  UserCheck,
  AlertTriangle,
  Lock,
  HeartHandshake,
  CheckCircle2,
} from 'lucide-react';
import safetyApi from '../api/safetyApi';
import { useToast } from '../context/ToastContext';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';
import { SkeletonLoader } from '../components/ui/Feedback';

export const SafetyPage = () => {
  const toast = useToast();

  const [blockedUsers, setBlockedUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBlocked = async () => {
    setLoading(true);
    try {
      const res = await safetyApi.getBlockedUsers();
      if (res.success && Array.isArray(res.data)) {
        setBlockedUsers(res.data);
      }
    } catch {
      // Soft fail
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlocked();
  }, []);

  const handleUnblock = async (userId) => {
    try {
      const res = await safetyApi.unblockUser(userId);
      if (res.success) {
        toast.success('Member unblocked.');
        fetchBlocked();
      } else {
        toast.error(res.message || 'Failed to unblock member.');
      }
    } catch {
      toast.error('Network error.');
    }
  };

  return (
    <div style={{ maxWidth: '780px', width: '100%', margin: '0 auto', padding: '16px 16px 40px 16px' }}>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '26px', fontWeight: '800' }}>
          Safety & Boundary Center
        </h1>
        <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
          Manage your blocked connections and review Amoria community integrity commitments.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Blocked Members Section */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-card)',
            padding: '24px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
            <Ban size={20} color="var(--color-danger)" />
            <h2 style={{ fontSize: '18px', fontWeight: '700' }}>Blocked Members</h2>
          </div>

          {loading ? (
            <SkeletonLoader count={2} type="text" />
          ) : blockedUsers.length === 0 ? (
            <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
              You have not blocked any members. When you block someone from Discover or Messages, their profile is completely hidden from your account.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {blockedUsers.map((item) => {
                const blockedUser = item.blockedUser || item;
                const userId = blockedUser.id || blockedUser.userId;
                const name = blockedUser.firstName
                  ? `${blockedUser.firstName} ${blockedUser.lastName || ''}`.trim()
                  : blockedUser.name || 'Member';

                return (
                  <div
                    key={userId}
                    style={{
                      padding: '12px 16px',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--color-canvas)',
                      border: '1px solid var(--color-border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600' }}>{name}</div>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-tertiary)' }}>
                        Blocked {item.blockedAt ? new Date(item.blockedAt).toLocaleDateString() : 'previously'}
                      </div>
                    </div>

                    <SecondaryButton onClick={() => handleUnblock(userId)} size="sm">
                      Unblock
                    </SecondaryButton>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Safety Principles Section */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-card)',
            padding: '24px',
          }}
        >
          <h2 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '14px' }}>
            Our Integrity Principles
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <CheckCircle2 size={18} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: '600' }}>Zero Tolerance for Harassment</h4>
                <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: '1.5' }}>
                  Offensive language, non-consensual solicitation, and deceptive behavior result in permanent administrative bans.
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <Lock size={18} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: '600' }}>Confidential Identity Storage</h4>
                <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: '1.5' }}>
                  Private verification documents are stored securely with strict role-based access. No sensitive ID document is ever exposed to third parties or other members.
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <HeartHandshake size={18} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: '600' }}>Emotional Transparency</h4>
                <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: '1.5' }}>
                  We encourage authentic declarations of relationship intentions to eliminate ambiguity and respect each member’s time and life aspirations.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SafetyPage;
