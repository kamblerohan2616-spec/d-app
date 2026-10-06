import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, MessageCircle, Heart, Sparkles, ChevronRight, Calendar } from 'lucide-react';
import matchApi from '../api/matchApi';
import { useTranslation } from '../i18n/LanguageContext';
import { VerificationBadge, CompatibilityBadge } from '../components/ui/Badges';
import { EmptyState, ErrorState, SkeletonLoader } from '../components/ui/Feedback';
import { PrimaryButton } from '../components/ui/Buttons';

export const MatchesPage = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { t } = useTranslation();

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
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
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
                  boxShadow: 'var(--shadow-subtle)',
                  padding: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px',
                  transition: 'all var(--transition-fast)',
                }}
                className="card-lift"
              >
                <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                  <img
                    src={photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'}
                    alt={displayName}
                    style={{
                      width: '64px',
                      height: '64px',
                      borderRadius: 'var(--radius-full)',
                      objectFit: 'cover',
                      border: '2px solid var(--color-accent-gold)',
                    }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <h3 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '15px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
                        {displayName}{partner.age ? ', ' + partner.age : ''}
                      </h3>
                      <VerificationBadge status={otherUser?.verificationStatus || (otherUser?.isVerified ? 'APPROVED' : 'NOT_SUBMITTED')} size="sm" showText={false} />
                    </div>
                    <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                      {partner.profession || partner.occupation || 'Intentional Member'}
                    </p>
                    <div style={{ marginTop: '4px' }}>
                      <CompatibilityBadge score={match.compatibilityScore || 92} size="sm" />
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', paddingTop: '10px', borderTop: '1px solid var(--color-border)' }}>
                  <button
                    type="button"
                    onClick={() => navigate('/profile/' + (partner.id || partner.userId))}
                    style={{
                      flex: 1,
                      padding: '8px',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--color-border)',
                      backgroundColor: '#FFFFFF',
                      fontSize: '12.5px',
                      fontFamily: 'var(--font-family-brand)',
                      fontWeight: '600',
                      cursor: 'pointer',
                    }}
                  >
                    View Profile
                  </button>

                  <PrimaryButton
                    onClick={() => navigate('/messages/' + matchId)}
                    icon={MessageCircle}
                    size="sm"
                    style={{ flex: 1 }}
                  >
                    {t('matches.startChat', 'Message')}
                  </PrimaryButton>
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
