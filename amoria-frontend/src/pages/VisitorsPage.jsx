import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { visitorApi } from '../api/visitorApi';
import { useToast } from '../context/ToastContext';
import { Eye, Shield, ArrowRight, Clock } from 'lucide-react';
import { formatDate } from '../utils/formatters';

export const VisitorsPage = () => {
  const navigate = useNavigate();
  const toast = useToast();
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

  if (loading) {
    return (
      <div style={{ padding: '40px 16px', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
        Loading member views...
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '24px 16px' }}>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--color-text-primary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Eye size={26} color="var(--color-primary)" />
          Profile Visitors
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
          Members who have recently reviewed your profile and intentional preferences.
        </p>
      </div>

      <div style={{
        padding: '12px 16px',
        backgroundColor: 'var(--color-primary-soft)',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--color-border)',
        marginBottom: '20px',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        fontSize: '13px',
        color: 'var(--color-text-secondary)'
      }}>
        <Shield size={18} color="var(--color-primary)" />
        <span>Privacy Shield: Members browsing in Incognito mode do not leave visit footprints. Blocked members are strictly excluded.</span>
      </div>

      {visitors.length === 0 ? (
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--color-border)',
          padding: '48px 24px',
          textAlign: 'center',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <Eye size={48} color="var(--color-border)" style={{ margin: '0 auto 16px' }} />
          <h3 style={{ fontSize: '18px', fontWeight: '600', color: 'var(--color-text-primary)', marginBottom: '8px' }}>
            No Recent Visitors Yet
          </h3>
          <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', maxWidth: '420px', margin: '0 auto' }}>
            As you interact on Discover, intentional connections will visit your profile. Check back soon!
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {visitors.map((item) => {
            const profile = item.profile || {};
            const memberId = item.visitorId || profile.userId || profile.id;
            const displayName = profile.firstName ? `${profile.firstName} ${profile.lastName || ''}`.trim() : profile.fullName || 'Member';
            const photo = profile.primaryPhotoUrl || (profile.photos && profile.photos[0]?.photoUrl) || null;

            return (
              <div
                key={memberId}
                onClick={() => navigate(`/profile/${memberId}`)}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--color-border)',
                  padding: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  cursor: 'pointer',
                  transition: 'border-color var(--transition-fast), box-shadow var(--transition-fast)',
                }}
              >
                <div style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: 'var(--radius-full)',
                  overflow: 'hidden',
                  backgroundColor: 'var(--color-surface-subtle)',
                  flexShrink: 0
                }}>
                  {photo ? (
                    <img src={photo} alt={displayName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-tertiary)', fontSize: '12px' }}>
                      Avatar
                    </div>
                  )}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
                      {displayName}{profile.age ? `, ${profile.age}` : ''}
                    </h3>
                    {item.visitCount > 1 && (
                      <span style={{
                        fontSize: '11px',
                        padding: '2px 8px',
                        backgroundColor: 'var(--color-primary-soft)',
                        color: 'var(--color-primary)',
                        borderRadius: 'var(--radius-full)',
                        fontWeight: '600'
                      }}>
                        {item.visitCount} visits
                      </span>
                    )}
                  </div>

                  <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {[profile.occupation || profile.profession, profile.city].filter(Boolean).join(' • ')}
                  </p>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--color-text-tertiary)', marginTop: '4px' }}>
                    <Clock size={12} />
                    <span>Visited {formatDate(item.visitedAt)}</span>
                  </div>
                </div>

                <div style={{ color: 'var(--color-text-tertiary)' }}>
                  <ArrowRight size={18} />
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