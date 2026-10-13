import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { favoriteApi } from '../api/favoriteApi';
import discoveryApi from '../api/discoveryApi';
import { useToast } from '../context/ToastContext';
import { useTranslation } from '../i18n/LanguageContext';
import { Bookmark, Heart, Sparkles, Trash2, ArrowRight, MapPin, Briefcase } from 'lucide-react';
import { VerificationBadge, CompatibilityBadge } from '../components/ui/Badges';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';
import { EmptyState, SkeletonLoader } from '../components/ui/Feedback';
import { getIntentionLabel, getIntentionIcon } from '../utils/connectionCategories';

export const FavoritesPage = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { t } = useTranslation();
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
      setFavorites((prev) => prev.filter((item) => (item.id || item.userId || item.favoriteUserId) !== targetUserId));
      toast.info('Removed ' + (name || 'member') + ' from saved profiles.');
    } catch (err) {
      toast.error('Could not remove favorite: ' + (err.message || 'Error'));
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
      <div style={{ maxWidth: '800px', width: '100%', margin: '0 auto', padding: '24px 16px' }}>
        <SkeletonLoader count={3} type="row" />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '820px', width: '100%', margin: '0 auto', padding: '20px 16px 48px 16px' }}>
      {/* Title */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-lg)', backgroundColor: 'var(--color-accent-gold-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-accent-gold-text)' }}>
            <Bookmark size={22} />
          </div>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--color-text-primary)' }}>
              {t('favorites.title', 'Saved Profiles')}
            </h1>
            <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
              {t('favorites.subtitle', 'Profiles you have bookmarked for mindful review and intentional connection.')}
            </p>
          </div>
        </div>
      </div>

      {favorites.length === 0 ? (
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', padding: '36px 24px', boxShadow: 'var(--shadow-card)' }}>
          <EmptyState
            icon={Bookmark}
            title={t('favorites.emptyTitle', 'No Saved Profiles Yet')}
            description={t('favorites.emptyDesc', 'When browsing intentional introductions on Discover, tap the bookmark button to save profiles you wish to revisit.')}
            actionLabel={t('favorites.emptyCta', 'Explore Introductions')}
            onAction={() => navigate('/discover')}
          />
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
          {favorites.map((item, idx) => {
            const profile = item.profile || item.favoriteUser || item;
            const memberId = item.favoriteUserId || item.id || item.userId || profile.id;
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
                  padding: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px',
                  transition: 'all var(--transition-fast)',
                }}
                className="card-lift"
              >
                {/* Photo & Quick Info */}
                <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                  <img
                    src={photo || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'}
                    alt={displayName}
                    style={{
                      width: '64px',
                      height: '64px',
                      borderRadius: 'var(--radius-full)',
                      objectFit: 'cover',
                      border: '1.5px solid var(--color-border)',
                      cursor: 'pointer',
                    }}
                    onClick={() => navigate('/profile/' + memberId)}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <h3
                        onClick={() => navigate('/profile/' + memberId)}
                        style={{
                          fontSize: '15px',
                          fontWeight: '700',
                          fontFamily: 'var(--font-family-brand)',
                          color: 'var(--color-text-primary)',
                          cursor: 'pointer',
                        }}
                      >
                        {displayName}{profile.age ? ', ' + profile.age : ''}
                      </h3>
                      <VerificationBadge status={profile?.verificationStatus || (profile?.isVerified ? 'APPROVED' : 'NOT_SUBMITTED')} size="sm" showText={false} />
                    </div>
                    <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                      {profile.profession || profile.occupation || 'Intentional Member'}
                    </p>
                    <div style={{ marginTop: '4px' }}>
                      <CompatibilityBadge score={profile.compatibilityScore} size="sm" />
                    </div>
                  </div>
                </div>

                {/* Seeking pill */}
                {profile.relationshipIntention && (
                  <div style={{ fontSize: '12px', color: 'var(--color-primary)', fontWeight: '600', padding: '4px 10px', backgroundColor: 'var(--color-primary-soft)', borderRadius: 'var(--radius-md)', alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                    <span>{getIntentionIcon(profile.relationshipIntention)}</span>
                    <span>Seeking: {getIntentionLabel(profile.relationshipIntention)}</span>
                  </div>
                )}

                {/* Actions */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', paddingTop: '10px', borderTop: '1px solid var(--color-border)' }}>
                  <button
                    type="button"
                    onClick={() => handleRemove(memberId, displayName)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      background: 'none',
                      border: 'none',
                      color: 'var(--color-text-tertiary)',
                      fontSize: '12px',
                      cursor: 'pointer',
                      padding: '4px',
                    }}
                    title="Remove from saved"
                  >
                    <Trash2 size={14} />
                    <span>Remove</span>
                  </button>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={() => navigate('/profile/' + memberId)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--color-border)',
                        backgroundColor: '#FFFFFF',
                        fontSize: '12px',
                        fontWeight: '600',
                        cursor: 'pointer',
                      }}
                    >
                      View
                    </button>
                    <button
                      type="button"
                      onClick={() => handleConnect(memberId, displayName)}
                      style={{
                        padding: '6px 14px',
                        borderRadius: 'var(--radius-md)',
                        border: 'none',
                        backgroundColor: 'var(--color-primary)',
                        color: '#FFFFFF',
                        fontSize: '12px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <Heart size={12} fill="#FFFFFF" />
                      <span>Connect</span>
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
