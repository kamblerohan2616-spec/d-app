import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, MessageCircle, Heart, Sparkles, ChevronRight } from 'lucide-react';
import matchApi from '../api/matchApi';
import { VerificationBadge, CompatibilityBadge } from '../components/ui/Badges';
import { EmptyState, ErrorState, SkeletonLoader } from '../components/ui/Feedback';
import { PrimaryButton } from '../components/ui/Buttons';

export const MatchesPage = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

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
    <div style={{ maxWidth: '780px', width: '100%', margin: '0 auto', padding: '16px 16px 32px 16px' }}>
      <div style={{ marginBottom: '20px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: '700' }}>Your Matches</h1>
        <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
          Mutual connections established through shared intention and resonance.
        </p>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <SkeletonLoader count={3} type="card" />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={fetchMatches} />
      ) : matches.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No Mutual Matches Yet"
          description="Continue reviewing your curated introductions in Discover. When mutual interest is expressed, your connection will appear here."
          actionLabel="Explore Introductions"
          onAction={() => navigate('/discover')}
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {matches.map((match) => {
            const partner = match.matchedUser || match.otherUser || match;
            const matchId = match.id || match.matchId;
            const photoUrl = partner.primaryPhotoUrl || partner.photoUrl;
            const displayName = partner.firstName ? `${partner.firstName} ${partner.lastName || ''}`.trim() : partner.name || 'Member';
            const initial = displayName.charAt(0) || 'M';

            return (
              <div
                key={matchId}
                onClick={() => navigate(`/messages/${matchId}`)}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--color-border)',
                  boxShadow: 'var(--shadow-subtle)',
                  padding: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  cursor: 'pointer',
                  transition: 'all var(--transition-base)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = 'var(--shadow-card-hover)';
                  e.currentTarget.style.borderColor = 'var(--color-border-hover)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = 'var(--shadow-subtle)';
                  e.currentTarget.style.borderColor = 'var(--color-border)';
                }}
              >
                {/* Avatar */}
                <div
                  style={{
                    position: 'relative',
                    width: '56px',
                    height: '56px',
                    borderRadius: 'var(--radius-full)',
                    backgroundColor: 'var(--color-primary-soft)',
                    border: '2px solid var(--color-accent-gold)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--color-primary)',
                    fontWeight: '700',
                    fontSize: '20px',
                    fontFamily: 'var(--font-family-brand)',
                    overflow: 'hidden',
                    flexShrink: 0,
                  }}
                >
                  {photoUrl ? (
                    <img
                      src={photoUrl}
                      alt={displayName}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  ) : (
                    initial
                  )}
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '700', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {displayName}{partner.age ? `, ${partner.age}` : ''}
                    </h3>
                    {partner.isVerified && <VerificationBadge size="sm" showText={false} />}
                  </div>

                  {partner.profession && (
                    <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {partner.profession}
                    </p>
                  )}

                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '6px' }}>
                    {match.compatibilityScore && (
                      <CompatibilityBadge score={match.compatibilityScore} size="sm" />
                    )}
                    <span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)' }}>
                      Connected {match.matchedAt ? new Date(match.matchedAt).toLocaleDateString() : 'recently'}
                    </span>
                  </div>
                </div>

                {/* Right CTA */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {match.unreadCount > 0 && (
                    <span
                      style={{
                        backgroundColor: 'var(--color-primary)',
                        color: '#FFFFFF',
                        fontSize: '11px',
                        fontWeight: '700',
                        borderRadius: 'var(--radius-full)',
                        padding: '2px 8px',
                      }}
                    >
                      {match.unreadCount} unread
                    </span>
                  )}
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: 'var(--radius-full)',
                      backgroundColor: 'var(--color-primary-soft)',
                      color: 'var(--color-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <MessageCircle size={18} />
                  </div>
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
