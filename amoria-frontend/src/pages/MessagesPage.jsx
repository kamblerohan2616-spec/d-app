import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircle, Users } from 'lucide-react';
import matchApi from '../api/matchApi';
import { VerificationBadge, CompatibilityBadge } from '../components/ui/Badges';
import { EmptyState, ErrorState, SkeletonLoader } from '../components/ui/Feedback';

export const MessagesPage = () => {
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
    <div style={{ maxWidth: '780px', width: '100%', margin: '0 auto', padding: '16px 16px 32px 16px' }}>
      <div style={{ marginBottom: '20px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: '700' }}>Messages</h1>
        <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
          Real-time conversations with your mutual connections.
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
          icon={MessageCircle}
          title="No Conversations Yet"
          description="When you match with someone, your private conversation opens here."
          actionLabel="Find Introductions"
          onAction={() => navigate('/discover')}
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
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
                  padding: '16px 20px',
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
                <div
                  style={{
                    width: '50px',
                    height: '50px',
                    borderRadius: 'var(--radius-full)',
                    backgroundColor: 'var(--color-primary-soft)',
                    color: 'var(--color-primary)',
                    fontWeight: '700',
                    fontSize: '18px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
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

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '15px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
                        {displayName}
                      </span>
                      {partner.isVerified && <VerificationBadge size="sm" showText={false} />}
                    </div>
                    {match.lastMessageTime && (
                      <span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)' }}>
                        {new Date(match.lastMessageTime).toLocaleDateString()}
                      </span>
                    )}
                  </div>

                  <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {match.lastMessageSnippet || 'Click to open conversation.'}
                  </p>
                </div>

                {match.unreadCount > 0 && (
                  <span
                    style={{
                      backgroundColor: 'var(--color-primary)',
                      color: '#FFFFFF',
                      fontSize: '11px',
                      fontWeight: '700',
                      borderRadius: 'var(--radius-full)',
                      padding: '3px 8px',
                    }}
                  >
                    {match.unreadCount}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MessagesPage;
