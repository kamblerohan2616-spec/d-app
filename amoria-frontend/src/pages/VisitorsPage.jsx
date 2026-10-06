import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { visitorApi } from '../api/visitorApi';
import discoveryApi from '../api/discoveryApi';
import { useToast } from '../context/ToastContext';
import { useTranslation } from '../i18n/LanguageContext';
import { Eye, Shield, ArrowRight, Clock, Heart, Sparkles, MapPin, Briefcase } from 'lucide-react';
import { formatDate } from '../utils/formatters';
import { VerificationBadge, CompatibilityBadge, Badge } from '../components/ui/Badges';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';
import { EmptyState, SkeletonLoader } from '../components/ui/Feedback';

export const VisitorsPage = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { t } = useTranslation();
  const [visitors, setVisitors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVisitors();
  }, []);

  const fetchVisitors = async () => {
    try {
      setLoading(true);
      const res = await visitorApi.getVisitors();
      if (res && res.data && res.data.content) {
        setVisitors(res.data.content);
      } else if (Array.isArray(res.data)) {
        setVisitors(res.data);
      }
    } catch (err) {
      toast.error('Could not load profile visitors: ' + (err.message || 'Server error'));
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async (memberId, name) => {
    try {
      const res = await discoveryApi.like(memberId);
      if (res.success) {
        toast.success('Interest expressed with ' + (name || 'member') + '.');
      } else {
        toast.error(res.message || 'Could not express interest.');
      }
    } catch {
      toast.error('Network error.');
    }
  };

  if (loading) {
    return (
      <div style={{ maxWidth: '780px', width: '100%', margin: '0 auto', padding: '24px 16px' }}>
        <SkeletonLoader count={3} type="row" />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '800px', width: '100%', margin: '0 auto', padding: '20px 16px 48px 16px' }}>
      {/* Title */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-lg)', backgroundColor: 'var(--color-primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)' }}>
            <Eye size={22} />
          </div>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--color-text-primary)' }}>
              {t('visitors.title', 'People Who Recently Viewed You')}
            </h1>
            <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
              {t('visitors.subtitle', 'Members who have recently reviewed your profile and intentional preferences.')}
            </p>
          </div>
        </div>
      </div>

      {/* Privacy Notice Banner */}
      <div
        style={{
          padding: '12px 16px',
          backgroundColor: 'var(--color-primary-soft)',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid rgba(184, 50, 79, 0.16)',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          fontSize: '12.5px',
          color: 'var(--color-text-secondary)',
          lineHeight: '1.45',
        }}
      >
        <Shield size={18} color="var(--color-primary)" style={{ flexShrink: 0 }} />
        <span>{t('visitors.privacyNotice', 'Privacy Shield: Members browsing in Incognito mode leave no visit footprint. Blocked members are strictly excluded.')}</span>
      </div>

      {visitors.length === 0 ? (
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', padding: '36px 24px', boxShadow: 'var(--shadow-card)' }}>
          <EmptyState
            icon={Eye}
            title={t('visitors.emptyTitle', 'No Recent Visitors Yet')}
            description={t('visitors.emptyDesc', 'As you interact with introductions on Discover, intentional connections will visit your profile.')}
            actionLabel={t('discover.exploreAll', 'Explore Introductions')}
            onAction={() => navigate('/discover')}
          />
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {visitors.map((item, idx) => {
            const profile = item.profile || {};
            const memberId = item.visitorId || profile.userId || profile.id;
            const displayName = profile.firstName ? (profile.firstName + ' ' + (profile.lastName || '')).trim() : profile.name || 'Member';
            const photo = profile.primaryPhotoUrl || (profile.photos && profile.photos[0]?.photoUrl) || null;

            return (
              <div
                key={memberId || idx}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-xl)',
                  border: '1px solid var(--color-border)',
                  boxShadow: 'var(--shadow-subtle)',
                  padding: '16px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  transition: 'all var(--transition-fast)',
                }}
                className="card-lift"
              >
                {/* Avatar */}
                <div
                  onClick={() => navigate('/profile/' + memberId)}
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: 'var(--radius-full)',
                    overflow: 'hidden',
                    backgroundColor: 'var(--color-surface-subtle)',
                    flexShrink: 0,
                    cursor: 'pointer',
                    border: '1.5px solid var(--color-border)',
                  }}
                >
                  <img
                    src={photo || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'}
                    alt={displayName}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>

                {/* Details */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
                    <h3
                      onClick={() => navigate('/profile/' + memberId)}
                      style={{
                        fontSize: '15px',
                        fontFamily: 'var(--font-family-brand)',
                        fontWeight: '700',
                        color: 'var(--color-text-primary)',
                        cursor: 'pointer',
                      }}
                    >
                      {displayName}{profile.age ? ', ' + profile.age : ''}
                    </h3>
                    <VerificationBadge status={profile?.verificationStatus || (profile?.isVerified ? 'APPROVED' : 'NOT_SUBMITTED')} size="sm" showText={false} />
                    {item.visitCount > 1 && (
                      <span
                        style={{
                          fontSize: '10.5px',
                          padding: '1px 7px',
                          backgroundColor: 'var(--color-primary-soft)',
                          color: 'var(--color-primary)',
                          borderRadius: 'var(--radius-full)',
                          fontWeight: '700',
                        }}
                      >
                        {item.visitCount} visits
                      </span>
                    )}
                  </div>

                  <p style={{ fontSize: '12.5px', color: 'var(--color-text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {[profile.profession || profile.occupation, profile.location || profile.city].filter(Boolean).join(' • ')}
                  </p>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '11.5px', color: 'var(--color-text-tertiary)', marginTop: '4px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={12} />
                      <span>{formatDate(item.visitedAt)}</span>
                    </span>
                    {profile.compatibilityScore && (
                      <CompatibilityBadge score={profile.compatibilityScore} size="sm" />
                    )}
                  </div>
                </div>

                {/* Quick Actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => handleConnect(memberId, displayName)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '7px 12px',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--color-primary-soft)',
                      color: 'var(--color-primary)',
                      border: '1px solid rgba(184, 50, 79, 0.2)',
                      fontSize: '12px',
                      fontFamily: 'var(--font-family-brand)',
                      fontWeight: '600',
                      cursor: 'pointer',
                    }}
                  >
                    <Heart size={13} fill="var(--color-primary)" />
                    <span>Connect</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate('/profile/' + memberId)}
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: 'var(--radius-full)',
                      border: '1px solid var(--color-border)',
                      backgroundColor: 'transparent',
                      color: 'var(--color-text-tertiary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                    title="View profile"
                  >
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default VisitorsPage;
