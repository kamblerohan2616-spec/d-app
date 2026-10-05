import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { favoriteApi } from '../api/favoriteApi';
import { useToast } from '../context/ToastContext';
import { Bookmark, Heart, Sparkles, Trash2, ArrowRight } from 'lucide-react';
import { SecondaryButton } from '../components/ui/Buttons';

export const FavoritesPage = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    try {
      setLoading(true);
      const res = await favoriteApi.getFavorites();
      if (res && res.data && res.data.content) {
        setFavorites(res.data.content);
      } else if (Array.isArray(res.data)) {
        setFavorites(res.data);
      }
    } catch (err) {
      toast.error('Failed to load favorites: ' + (err.message || 'Server error'));
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (targetUserId, name) => {
    try {
      await favoriteApi.removeFavorite(targetUserId);
      setFavorites((prev) => prev.filter((item) => (item.id || item.userId) !== targetUserId));
      toast.info(`Removed ${name || 'member'} from favorites`);
    } catch (err) {
      toast.error('Could not remove favorite: ' + (err.message || 'Error'));
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '40px 16px', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
        Loading your curated favorites...
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '24px 16px' }}>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--color-text-primary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Bookmark size={26} color="var(--color-primary)" />
          Curated Favorites
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
          Members you have bookmarked for mindful review and intentional connection.
        </p>
      </div>

      {favorites.length === 0 ? (
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--color-border)',
          padding: '48px 24px',
          textAlign: 'center',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <Bookmark size={48} color="var(--color-border)" style={{ margin: '0 auto 16px' }} />
          <h3 style={{ fontSize: '18px', fontWeight: '600', color: 'var(--color-text-primary)', marginBottom: '8px' }}>
            No Bookmarked Profiles Yet
          </h3>
          <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', maxWidth: '420px', margin: '0 auto 24px' }}>
            When browsing intentional connections on Discover, tap the favorite button to bookmark profiles you'd like to revisit.
          </p>
          <SecondaryButton onClick={() => navigate('/discover')}>
            Explore Discover
          </SecondaryButton>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
          gap: '20px'
        }}>
          {favorites.map((member) => {
            const memberId = member.id || member.userId;
            const displayName = member.firstName ? `${member.firstName} ${member.lastName || ''}`.trim() : member.fullName || 'Member';
            const photo = member.primaryPhotoUrl || (member.photos && member.photos[0]?.photoUrl) || null;

            return (
              <div
                key={memberId}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--color-border)',
                  overflow: 'hidden',
                  boxShadow: 'var(--shadow-sm)',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'transform var(--transition-fast), box-shadow var(--transition-fast)',
                }}
              >
                <div
                  onClick={() => navigate(`/profile/${memberId}`)}
                  style={{
                    height: '240px',
                    backgroundColor: 'var(--color-surface-subtle, #F8F9FA)',
                    position: 'relative',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  {photo ? (
                    <img
                      src={photo}
                      alt={displayName}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <div style={{ color: 'var(--color-text-tertiary)', fontSize: '14px' }}>
                      Profile Photo
                    </div>
                  )}

                  {member.relationshipIntention && (
                    <span style={{
                      position: 'absolute',
                      bottom: '10px',
                      left: '10px',
                      backgroundColor: 'rgba(0, 0, 0, 0.65)',
                      color: '#FFFFFF',
                      fontSize: '11px',
                      padding: '4px 8px',
                      borderRadius: 'var(--radius-sm)',
                      fontWeight: '500',
                      backdropFilter: 'blur(4px)'
                    }}>
                      {member.relationshipIntention}
                    </span>
                  )}
                </div>

                <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '4px' }}>
                    <h3
                      onClick={() => navigate(`/profile/${memberId}`)}
                      style={{ fontSize: '16px', fontWeight: '700', color: 'var(--color-text-primary)', cursor: 'pointer' }}
                    >
                      {displayName}{member.age ? `, ${member.age}` : ''}
                    </h3>
                  </div>

                  <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginBottom: '8px' }}>
                    {[member.occupation || member.profession, member.city].filter(Boolean).join(' • ')}
                  </p>

                  <div style={{ marginTop: 'auto', display: 'flex', gap: '8px', paddingTop: '12px', borderTop: '1px solid var(--color-border)' }}>
                    <button
                      type="button"
                      onClick={() => navigate(`/profile/${memberId}`)}
                      style={{
                        flex: 1,
                        padding: '8px 12px',
                        backgroundColor: 'var(--color-primary-soft)',
                        color: 'var(--color-primary)',
                        border: 'none',
                        borderRadius: 'var(--radius-md)',
                        fontSize: '13px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px'
                      }}
                    >
                      View Profile <ArrowRight size={14} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRemove(memberId, displayName)}
                      title="Remove from favorites"
                      style={{
                        padding: '8px 10px',
                        backgroundColor: 'transparent',
                        color: 'var(--color-text-tertiary)',
                        border: '1px solid var(--color-border)',
                        borderRadius: 'var(--radius-md)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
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

export default FavoritesPage;