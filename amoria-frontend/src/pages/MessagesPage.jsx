import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircle, Users, ArrowRight } from 'lucide-react';
import matchApi from '../api/matchApi';
import { useTranslation } from '../i18n/LanguageContext';
import { VerificationBadge, CompatibilityBadge } from '../components/ui/Badges';
import { EmptyState, ErrorState, SkeletonLoader } from '../components/ui/Feedback';

export const MessagesPage = () => {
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
        setError(res.message || 'Unable to retrieve conversations.');
      }
    } catch {
      setError('Connection interrupted.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatches();
  }, []);

  return (
    <div style={{ maxWidth: '800px', width: '100%', margin: '0 auto', padding: '20px 16px 48px 16px' }}>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--color-text-primary)' }}>
          {t('nav.messages', 'Messages')}
        </h1>
        <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
          Conversations with your mutual connections.
        </p>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <SkeletonLoader count={3} type="row" />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={fetchMatches} />
      ) : matches.length === 0 ? (
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', padding: '36px 24px', boxShadow: 'var(--shadow-card)' }}>
          <EmptyState
            icon={MessageCircle}
            title={t('chat.noMessagesTitle', 'No Active Conversations')}
            description="When you and an aligned introduction mutually express interest, your private conversation opens here."
            actionLabel={t('discover.exploreAll', 'Explore Introductions')}
            onAction={() => navigate('/discover')}
          />
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {matches.map((match) => {
            const partner = match.matchedUser || match.otherUser || match;
            const matchId = match.id || match.matchId;
            const photoUrl = partner.primaryPhotoUrl || partner.photoUrl;
            const displayName = partner.firstName ? (partner.firstName + ' ' + (partner.lastName || '')).trim() : partner.name || 'Member';

            return (
              <div
                key={matchId}
                onClick={() => navigate('/messages/' + matchId)}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-xl)',
                  border: '1px solid var(--color-border)',
                  boxShadow: 'var(--shadow-subtle)',
                  padding: '16px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  cursor: 'pointer',
                  transition: 'all var(--transition-fast)',
                }}
                className="card-lift"
              >
                <div style={{ position: 'relative' }}>
                  <img
                    src={photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'}
                    alt={displayName}
                    style={{
                      width: '58px',
                      height: '58px',
                      borderRadius: 'var(--radius-full)',
                      objectFit: 'cover',
                      border: '2px solid var(--color-accent-gold)',
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 0,
                      right: 0,
                      width: '12px',
                      height: '12px',
                      borderRadius: 'var(--radius-full)',
                      backgroundColor: 'var(--color-success)',
                      border: '2px solid #FFFFFF',
                    }}
                  />
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <h4 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '15px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
                        {displayName}{partner.age ? ', ' + partner.age : ''}
                      </h4>
                      <VerificationBadge status={otherUser?.verificationStatus || (otherUser?.isVerified ? 'APPROVED' : 'NOT_SUBMITTED')} size="sm" showText={false} />
                    </div>
                  </div>

                  <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {match.lastMessageContent || partner.profession || 'Tap to open private conversation...'}
                  </p>

                  <div style={{ marginTop: '4px' }}>
                    <CompatibilityBadge score={match.compatibilityScore || 92} size="sm" />
                  </div>
                </div>

                <div style={{ color: 'var(--color-primary)' }}>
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

export default MessagesPage;
