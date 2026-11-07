import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, MessageCircle, Heart, Sparkles, ChevronRight, Calendar, Phone, Video } from 'lucide-react';
import matchApi from '../api/matchApi';
import { useTranslation } from '../i18n/LanguageContext';
import { useCall } from '../calling';
import { VerificationBadge, CompatibilityBadge } from '../components/ui/Badges';
import { EmptyState, ErrorState, SkeletonLoader } from '../components/ui/Feedback';
import { PrimaryButton } from '../components/ui/Buttons';

export const MatchesPage = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { startCall } = useCall();

  const fetchMatches = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await matchApi.getMyMatches();
      if (res.success && Array.isArray(res.data)) {
        setMatches(res.data);
      } else {
        setError(res.message || 'Unable to retrieve matches.');
      }
    } catch {
      setError('Connection interrupted. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatches();
  }, []);

  return (
    <div style={{ maxWidth: '820px', width: '100%', margin: '0 auto', padding: '20px 16px 48px 16px' }}>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--color-text-primary)' }}>
          {t('matches.title', 'Mutual Connections')}
        </h1>
        <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
          {t('matches.subtitle', 'Connections established through mutual interest and aligned compatibility.')}
        </p>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <SkeletonLoader count={3} type="card" />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={fetchMatches} />
      ) : matches.length === 0 ? (
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', padding: '36px 24px', boxShadow: 'var(--shadow-card)' }}>
          <EmptyState
            icon={Users}
            title={t('matches.emptyTitle', 'No Mutual Matches Yet')}
            description={t('matches.emptyDesc', 'Continue reviewing your daily curated introductions. When someone expresses mutual interest, your match will appear here.')}
            actionLabel={t('matches.emptyCta', 'Explore Introductions')}
            onAction={() => navigate('/discover')}
          />
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '18px' }}>
          {matches.map((match) => {
            const partner = match.matchedUser || match.otherUser || match;
            const matchId = match.id || match.matchId;
            const photoUrl = partner.primaryPhotoUrl || partner.photoUrl;
            const displayName = partner.firstName ? (partner.firstName + ' ' + (partner.lastName || '')).trim() : partner.name || 'Member';

            return (
              <div
                key={matchId}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-xl)',
                  border: '1px solid var(--color-border)',
                  boxShadow: 'var(--shadow-card)',
                  padding: '22px 20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px',
                  position: 'relative',
                  overflow: 'hidden',
                  transition: 'all var(--transition-base)',
                }}
                className="card-lift"
              >
                {/* Subtle top romantic border line */}
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '3px',
                    background: 'var(--gradient-romantic)',
                  }}
                />

                <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                  <div style={{ position: 'relative' }}>
                    <img
                      src={photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'}
                      alt={displayName}
                      style={{
                        width: '68px',
                        height: '68px',
                        borderRadius: 'var(--radius-full)',
                        objectFit: 'cover',
                        border: '2.5px solid var(--color-accent-gold)',
                        boxShadow: '0 4px 14px rgba(197, 160, 89, 0.22)',
                      }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        bottom: '2px',
                        right: '2px',
                        width: '13px',
                        height: '13px',
                        borderRadius: 'var(--radius-full)',
                        backgroundColor: 'var(--color-success)',
                        border: '2px solid #FFFFFF',
                      }}
                    />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <h3 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '16px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
                        {displayName}{partner.age ? ', ' + partner.age : ''}
                      </h3>
                      <VerificationBadge status={partner?.verificationStatus || (partner?.isVerified ? 'APPROVED' : 'NOT_SUBMITTED')} size="sm" showText={false} />
                    </div>
                    <p style={{ fontSize: '12.5px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                      {partner.profession || partner.occupation || 'Intentional Member'}
                    </p>
                    <div style={{ marginTop: '6px' }}>
                      <CompatibilityBadge score={match.compatibilityScore} size="sm" />
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', paddingTop: '12px', borderTop: '1px solid var(--color-border-subtle)', alignItems: 'center' }}>
                  <button
                    type="button"
                    onClick={() => navigate('/profile/' + (partner.id || partner.userId))}
                    style={{
                      flex: 1,
                      padding: '10px 12px',
                      borderRadius: 'var(--radius-md)',
                      border: '1.5px solid var(--color-border)',
                      backgroundColor: 'var(--color-surface-subtle)',
                      color: 'var(--color-text-primary)',
                      fontSize: '13px',
                      fontFamily: 'var(--font-family-brand)',
                      fontWeight: '600',
                      cursor: 'pointer',
                      transition: 'all var(--transition-fast)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#FFFFFF';
                      e.currentTarget.style.borderColor = 'var(--color-border-hover)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--color-surface-subtle)';
                      e.currentTarget.style.borderColor = 'var(--color-border)';
                    }}
                  >
                    View Dossier
                  </button>

                  <PrimaryButton
                    onClick={() => navigate('/messages/' + matchId)}
                    icon={MessageCircle}
                    size="sm"
                    style={{ flex: 1.1 }}
                  >
                    {t('matches.startChat', 'Open Chat')}
                  </PrimaryButton>

                  {/* Audio Call Button */}
                  <button
                    type="button"
                    onClick={() => startCall(Number(matchId), 'AUDIO')}
                    title={`Start HD Audio Call with ${displayName}`}
                    aria-label={`Start Audio Call with ${displayName}`}
                    style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: 'var(--radius-md)',
                      border: '1.5px solid var(--color-primary-border)',
                      backgroundColor: 'var(--color-primary-soft)',
                      color: 'var(--color-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      flexShrink: 0,
                      transition: 'all 0.2s ease',
                      boxShadow: '0 1px 3px rgba(184, 50, 79, 0.1)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--color-primary)';
                      e.currentTarget.style.color = '#FFFFFF';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--color-primary-soft)';
                      e.currentTarget.style.color = 'var(--color-primary)';
                    }}
                  >
                    <Phone size={16} />
                  </button>

                  {/* Video Call Button */}
                  <button
                    type="button"
                    onClick={() => startCall(Number(matchId), 'VIDEO')}
                    title={`Start HD Video Call with ${displayName}`}
                    aria-label={`Start Video Call with ${displayName}`}
                    style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: 'var(--radius-md)',
                      border: '1.5px solid #BBF7D0',
                      backgroundColor: '#F0FDF4',
                      color: '#15803D',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      flexShrink: 0,
                      transition: 'all 0.2s ease',
                      boxShadow: '0 1px 3px rgba(21, 128, 61, 0.1)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#16A34A';
                      e.currentTarget.style.color = '#FFFFFF';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = '#F0FDF4';
                      e.currentTarget.style.color = '#15803D';
                    }}
                  >
                    <Video size={16} />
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

export default MatchesPage;
