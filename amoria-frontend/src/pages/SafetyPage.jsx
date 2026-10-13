import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  Ban,
  UserCheck,
  AlertTriangle,
  Lock,
  HeartHandshake,
  CheckCircle2,
  EyeOff,
  PhoneCall,
  Sparkles
} from 'lucide-react';
import safetyApi from '../api/safetyApi';
import { useToast } from '../context/ToastContext';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';
import { SkeletonLoader } from '../components/ui/Feedback';

export const SafetyPage = () => {
  const navigate = useNavigate();
  const toast = useToast();

  const [blockedUsers, setBlockedUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unblockingId, setUnblockingId] = useState(null);

  const fetchBlocked = async () => {
    setLoading(true);
    try {
      const res = await safetyApi.getBlockedUsers();
      if (res && res.success && Array.isArray(res.data)) {
        setBlockedUsers(res.data);
      } else if (Array.isArray(res?.data)) {
        setBlockedUsers(res.data);
      } else if (Array.isArray(res)) {
        setBlockedUsers(res);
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
    setUnblockingId(userId);
    try {
      const res = await safetyApi.unblockUser(userId);
      if (res.success) {
        toast.success('Member unblocked successfully.');
        fetchBlocked();
      } else {
        toast.error(res.message || 'Failed to unblock member.');
      }
    } catch {
      toast.error('Network error while unblocking member.');
    } finally {
      setUnblockingId(null);
    }
  };

  return (
    <div style={{ maxWidth: '860px', width: '100%', margin: '0 auto', padding: '24px 16px 80px 16px' }}>
      {/* Header */}
      <div style={{
        textAlign: 'center',
        maxWidth: '640px',
        margin: '0 auto 36px auto'
      }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--color-primary)', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px' }}>
          <ShieldAlert size={16} />
          <span>Safety & Boundaries Center</span>
        </div>
        <h1 style={{ fontSize: '30px', fontWeight: '700', color: 'var(--color-text-primary)', fontFamily: 'var(--font-brand)', margin: 0 }}>
          Your Safety, Privacy & Control
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginTop: '8px', lineHeight: 1.6 }}>
          Let's Meet was built on mutual respect, professional courtesy, and real-world safety. We empower you with complete privacy controls, discreet blocking, and member verification.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
        {/* Core Safety Principles */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '20px'
        }}>
          {[
            {
              icon: Lock,
              title: 'Photo Shield & Privacy',
              desc: 'Keep secondary photos blurred until you explicitly approve a connection’s viewing request.'
            },
            {
              icon: HeartHandshake,
              title: 'In-Person Meeting Guidelines',
              desc: 'Always meet in vibrant public venues or official meetup spaces. Share your plans with a trusted contact.'
            },
            {
              icon: AlertTriangle,
              title: 'Financial Protection',
              desc: 'Never send money, cryptocurrency, or wire transfers to anyone you meet online.'
            }
          ].map((principle, idx) => {
            const Icon = principle.icon;
            return (
              <div
                key={idx}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-xl)',
                  border: '1px solid var(--color-border)',
                  padding: '24px',
                  boxShadow: 'var(--shadow-subtle)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px'
                }}
              >
                <div style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: 'var(--radius-lg)',
                  backgroundColor: 'var(--color-primary-soft)',
                  color: 'var(--color-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <Icon size={20} />
                </div>
                <h4 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--color-text-primary)', margin: 0 }}>
                  {principle.title}
                </h4>
                <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: 0, lineHeight: 1.5 }}>
                  {principle.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* Blocked Members Management */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--color-border)',
          boxShadow: 'var(--shadow-card)',
          padding: '28px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Ban size={20} style={{ color: 'var(--color-danger)' }} />
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--color-text-primary)', margin: 0 }}>
                  Blocked Profiles ({blockedUsers.length})
                </h3>
                <span style={{ fontSize: '12px', color: 'var(--color-text-tertiary)' }}>
                  Blocked profiles cannot view your profile, send messages, or propose dates.
                </span>
              </div>
            </div>
          </div>

          {loading ? (
            <SkeletonLoader count={2} type="card" />
          ) : blockedUsers.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 16px', backgroundColor: 'var(--color-surface-subtle)', borderRadius: 'var(--radius-lg)' }}>
              <UserCheck size={32} style={{ color: 'var(--color-success)', marginBottom: '8px' }} />
              <p style={{ fontSize: '14px', fontWeight: '600', color: 'var(--color-text-primary)', margin: 0 }}>
                No Blocked Members
              </p>
              <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px', margin: 0 }}>
                You have not blocked anyone. You can block any member directly from their profile or chat at any time.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {blockedUsers.map((b) => {
                const targetUser = b.blockedUser || b;
                const name = targetUser.firstName ? `${targetUser.firstName} ${targetUser.lastName || ''}` : (targetUser.fullName || 'Member');
                return (
                  <div
                    key={b.id || targetUser.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '14px 18px',
                      borderRadius: 'var(--radius-lg)',
                      border: '1px solid var(--color-border)',
                      backgroundColor: 'var(--color-surface)'
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
                        {name}
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', marginTop: '2px' }}>
                        Blocked on {b.createdAt ? new Date(b.createdAt).toLocaleDateString() : 'Previously'}
                      </div>
                    </div>

                    <SecondaryButton
                      size="sm"
                      onClick={() => handleUnblock(targetUser.id || b.id)}
                      disabled={unblockingId === (targetUser.id || b.id)}
                    >
                      {unblockingId === (targetUser.id || b.id) ? 'Unblocking...' : 'Unblock'}
                    </SecondaryButton>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Safety Hotline Banner */}
        <div style={{
          backgroundColor: 'var(--color-primary-soft)',
          borderRadius: 'var(--radius-xl)',
          padding: '24px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px'
        }}>
          <div>
            <h4 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--color-primary)', margin: 0 }}>
              Need urgent assistance or report severe misconduct?
            </h4>
            <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px', margin: 0 }}>
              Our trust & safety concierge reviews critical reports with highest priority.
            </p>
          </div>
          <SecondaryButton onClick={() => navigate('/settings')}>
            Account Settings & Privacy
          </SecondaryButton>
        </div>
      </div>
    </div>
  );
};

export default SafetyPage;
