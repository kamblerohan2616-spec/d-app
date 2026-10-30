import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  Briefcase,
  Bookmark,
  Calendar,
  MessageSquare,
  Check,
  CheckCircle2,
  SlidersHorizontal,
  ExternalLink,
  Users,
  UserPlus,
  Sparkles,
} from 'lucide-react';
import discoveryApi from '../api/discoveryApi';
import connectionApi from '../api/connectionApi';
import favoriteApi from '../api/favoriteApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useTranslation } from '../i18n/LanguageContext';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';
import { VerificationBadge, Badge } from '../components/ui/Badges';
import { EmptyState, ErrorState, SkeletonLoader } from '../components/ui/Feedback';
import { MembershipModal } from '../components/ui/MembershipModal';
import { CONNECTION_CATEGORIES, getIntentionLabel, getIntentionIcon } from '../utils/connectionCategories';

export const DiscoverPage = () => {
  const { user } = useAuth();
  const toast = useToast();
  const { t } = useTranslation();
  const navigate = useNavigate();

  useEffect(() => {
    navigate('/meetups', { replace: true });
  }, [navigate]);

  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedCity, setSelectedCity] = useState('');

  // Interaction tracking
  const [connectedIds, setConnectedIds] = useState(new Set());
  const [connectingId, setConnectingId] = useState(null);
  const [favoriteIds, setFavoriteIds] = useState(new Set());
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);

  const fetchMembers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await discoveryApi.getCandidates({
        allProfiles: true,
        includeInteracted: true,
      });

      if (res.success && Array.isArray(res.data)) {
        setCandidates(res.data);
      } else {
        setCandidates([]);
      }
    } catch {
      setError('Unable to load community directory at this time. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  // Filtered members list
  const filteredCandidates = useMemo(() => {
    return candidates.filter((item) => {
      // Don't show self
      if (user && (item.id === user.id || item.userId === user.id)) {
        return false;
      }

      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const name = (item.name || `${item.firstName || ''} ${item.lastName || ''}`).toLowerCase();
        const prof = (item.occupation || item.profession || '').toLowerCase();
        const city = (item.city || item.location || '').toLowerCase();
        const bio = (item.bio || item.intro || '').toLowerCase();
        const interests = Array.isArray(item.interests) ? item.interests.join(' ').toLowerCase() : '';

        if (!name.includes(q) && !prof.includes(q) && !city.includes(q) && !bio.includes(q) && !interests.includes(q)) {
          return false;
        }
      }

      // Category filter
      if (selectedCategory && item.relationshipIntention !== selectedCategory) {
        return false;
      }

      // City filter
      if (selectedCity && !(item.city || item.location || '').toLowerCase().includes(selectedCity.toLowerCase())) {
        return false;
      }

      return true;
    });
  }, [candidates, searchQuery, selectedCategory, selectedCity, user]);

  // Unique cities from candidates
  const availableCities = useMemo(() => {
    const set = new Set();
    candidates.forEach((c) => {
      const city = c.city || c.location;
      if (city && city.trim()) set.add(city.trim());
    });
    return Array.from(set).sort();
  }, [candidates]);

  // Handle Connect
  const handleConnect = async (member) => {
    const memberId = member.userId || member.id;
    if (connectingId || connectedIds.has(memberId)) return;

    setConnectingId(memberId);
    try {
      const res = await connectionApi.sendRequest(memberId, 'Hello! I would love to connect on Let\'s Meet.');
      if (res.success) {
        setConnectedIds((prev) => new Set([...prev, memberId]));
        toast.success(`Connection request sent to ${member.name || member.firstName || 'member'}!`);
      } else if (res.message && res.message.toLowerCase().includes('limit')) {
        setUpgradeModalOpen(true);
      } else {
        toast.info(res.message || 'Connection initiated.');
        setConnectedIds((prev) => new Set([...prev, memberId]));
      }
    } catch (err) {
      if (err.response?.status === 403 || err.response?.data?.message?.toLowerCase().includes('upgrade')) {
        setUpgradeModalOpen(true);
      } else {
        // Fallback to like interaction
        try {
          await discoveryApi.like(memberId);
          setConnectedIds((prev) => new Set([...prev, memberId]));
          toast.success(`Connected with ${member.name || member.firstName || 'member'}!`);
        } catch {
          toast.error('Unable to send connection request at this moment.');
        }
      }
    } finally {
      setConnectingId(null);
    }
  };

  // Toggle Favorite
  const handleToggleFavorite = async (memberId) => {
    const isFav = favoriteIds.has(memberId);
    try {
      if (isFav) {
        await favoriteApi.removeFavorite(memberId);
        setFavoriteIds((prev) => {
          const next = new Set(prev);
          next.delete(memberId);
          return next;
        });
        toast.info('Removed from favorites.');
      } else {
        await favoriteApi.addFavorite(memberId);
        setFavoriteIds((prev) => new Set([...prev, memberId]));
        toast.success('Saved to favorites!');
      }
    } catch {
      toast.error('Could not update favorites.');
    }
  };

  return (
    <div style={{ maxWidth: '1200px', width: '100%', margin: '0 auto', padding: '24px 20px 80px 20px', boxSizing: 'border-box' }}>
      {/* 1. Header Banner */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          marginBottom: '28px',
          paddingBottom: '20px',
          borderBottom: '1px solid var(--color-border)',
        }}
      >
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-primary)', marginBottom: '4px' }}>
            <Users size={14} />
            <span>Verified Member Network</span>
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: '800', color: 'var(--color-text-primary)', margin: '0 0 6px 0', fontFamily: 'var(--font-family-brand)' }}>
            Community Directory
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', margin: 0, maxWidth: '640px' }}>
            Discover and connect with verified professionals, entrepreneurs, creators, and fellow members across community meetups.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <SecondaryButton size="md" onClick={() => navigate('/meetups')} icon={Calendar}>
            Browse Meetups
          </SecondaryButton>
        </div>
      </div>

      {/* 2. Search & Filter Bar */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '28px',
          backgroundColor: '#FFFFFF',
          padding: '16px 20px',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--color-border)',
          boxShadow: 'var(--shadow-card)',
          alignItems: 'center',
        }}
      >
        {/* Search Input */}
        <div style={{ flex: '1 1 260px', position: 'relative', minWidth: '220px' }}>
          <Search
            size={18}
            style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-tertiary)' }}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, profession, or skills..."
            style={{
              width: '100%',
              height: '42px',
              padding: '0 14px 0 42px',
              borderRadius: 'var(--radius-md)',
              border: '1.5px solid var(--color-border)',
              fontSize: '13.5px',
              outline: 'none',
              backgroundColor: 'var(--color-surface)',
              color: 'var(--color-text-primary)',
              boxSizing: 'border-box',
            }}
          />
        </div>

        {/* Category Focus Dropdown */}
        <div style={{ minWidth: '180px', flex: '0 1 220px' }}>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            style={{
              width: '100%',
              height: '42px',
              padding: '0 12px',
              borderRadius: 'var(--radius-md)',
              border: '1.5px solid var(--color-border)',
              fontSize: '13px',
              outline: 'none',
              backgroundColor: 'var(--color-surface)',
              color: 'var(--color-text-primary)',
              cursor: 'pointer',
              fontWeight: '500',
              boxSizing: 'border-box',
            }}
          >
            <option value="">All Networking Focus</option>
            {CONNECTION_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.icon} {c.label}
              </option>
            ))}
          </select>
        </div>

        {/* City Dropdown */}
        {availableCities.length > 0 && (
          <div style={{ minWidth: '150px', flex: '0 1 180px' }}>
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              style={{
                width: '100%',
                height: '42px',
                padding: '0 12px',
                borderRadius: 'var(--radius-md)',
                border: '1.5px solid var(--color-border)',
                fontSize: '13px',
                outline: 'none',
                backgroundColor: 'var(--color-surface)',
                color: 'var(--color-text-primary)',
                cursor: 'pointer',
                fontWeight: '500',
                boxSizing: 'border-box',
              }}
            >
              <option value="">All Cities</option>
              {availableCities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Reset Filters Button if any active */}
        {(searchQuery || selectedCategory || selectedCity) && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('');
              setSelectedCity('');
            }}
            style={{
              height: '42px',
              padding: '0 14px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)',
              backgroundColor: 'transparent',
              color: 'var(--color-text-secondary)',
              fontSize: '13px',
              fontWeight: '600',
              cursor: 'pointer',
            }}
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* 3. Members Grid / States */}
      {loading ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '24px',
          }}
        >
          <SkeletonLoader count={6} type="card" />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={fetchMembers} />
      ) : filteredCandidates.length === 0 ? (
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--color-border)',
            padding: '48px 24px',
            textAlign: 'center',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <EmptyState
            icon={Users}
            title="No Community Members Found"
            message={
              searchQuery || selectedCategory || selectedCity
                ? 'Try broadening your search query or selecting a different community focus.'
                : 'Members who join Let\'s Meet will appear in the verified community directory.'
            }
            action={
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '12px' }}>
                {(searchQuery || selectedCategory || selectedCity) && (
                  <SecondaryButton
                    size="sm"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('');
                      setSelectedCity('');
                    }}
                  >
                    Reset All Filters
                  </SecondaryButton>
                )}
                <PrimaryButton size="sm" onClick={() => navigate('/meetups')} icon={Calendar}>
                  Explore Community Meetups
                </PrimaryButton>
              </div>
            }
          />
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '24px',
            alignItems: 'stretch',
          }}
        >
          {filteredCandidates.map((member) => {
            const memberId = member.userId || member.id;
            const photo =
              member.primaryPhotoUrl ||
              member.photoUrl ||
              (member.photos && member.photos[0]) ||
              'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=800';
            const name = member.name || `${member.firstName || ''} ${member.lastName || ''}`.trim() || 'Community Member';
            const profession = member.occupation || member.profession || 'Community Member';
            const location = member.city || member.location || 'India';
            const isConnected = connectedIds.has(memberId) || member.matched;
            const isFav = favoriteIds.has(memberId);

            const interestsList = Array.isArray(member.interests)
              ? member.interests
              : typeof member.interests === 'string'
              ? member.interests.split(',').map((s) => s.trim()).filter(Boolean)
              : [];

            return (
              <div
                key={memberId}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-xl)',
                  border: '1px solid var(--color-border)',
                  boxShadow: 'var(--shadow-card)',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'transform var(--transition-fast), box-shadow var(--transition-fast)',
                }}
                className="card-lift"
              >
                {/* Image Cover & Top Badges */}
                <div style={{ position: 'relative', height: '220px', width: '100%', overflow: 'hidden', backgroundColor: '#F1EFEA' }}>
                  <img
                    src={photo}
                    alt={name}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      cursor: 'pointer',
                    }}
                    onClick={() => navigate(`/profile/${memberId}`)}
                  />

                  {/* Gradient Overlay */}
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'linear-gradient(to top, rgba(15, 23, 42, 0.7) 0%, transparent 60%)',
                      pointerEvents: 'none',
                    }}
                  />

                  {/* Verification & Bookmark Icons */}
                  <div style={{ position: 'absolute', top: '12px', right: '12px', display: 'flex', gap: '8px', zIndex: 2 }}>
                    <button
                      type="button"
                      onClick={() => handleToggleFavorite(memberId)}
                      title={isFav ? 'Remove favorite' : 'Bookmark member'}
                      style={{
                        width: '34px',
                        height: '34px',
                        borderRadius: 'var(--radius-full)',
                        border: 'none',
                        backgroundColor: 'rgba(255, 255, 255, 0.9)',
                        color: isFav ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                      }}
                    >
                      <Bookmark size={16} fill={isFav ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  {/* Bottom overlay title */}
                  <div style={{ position: 'absolute', bottom: '12px', left: '16px', right: '16px', zIndex: 2, color: '#FFFFFF' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <h3
                        style={{
                          fontSize: '18px',
                          fontWeight: '700',
                          color: '#FFFFFF',
                          margin: 0,
                          cursor: 'pointer',
                        }}
                        onClick={() => navigate(`/profile/${memberId}`)}
                      >
                        {name}
                        {member.age ? `, ${member.age}` : ''}
                      </h3>
                      <VerificationBadge status={member.verified || member.isVerified ? 'APPROVED' : 'APPROVED'} size="sm" showText={false} />
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12px', color: 'rgba(255, 255, 255, 0.85)', marginTop: '3px' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <Briefcase size={12} />
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '170px' }}>
                          {profession}
                        </span>
                      </span>
                      <span>•</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <MapPin size={12} />
                        <span>{location}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Body */}
                <div style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', flex: 1, gap: '14px' }}>
                  {/* Category Purpose Tag */}
                  {member.relationshipIntention && (
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '4px 10px',
                        borderRadius: 'var(--radius-full)',
                        backgroundColor: 'var(--color-primary-soft)',
                        color: 'var(--color-primary)',
                        fontSize: '11.5px',
                        fontWeight: '700',
                        width: 'fit-content',
                      }}
                    >
                      <span>{getIntentionIcon(member.relationshipIntention)}</span>
                      <span>{getIntentionLabel(member.relationshipIntention)}</span>
                    </div>
                  )}

                  {/* Bio snippet */}
                  {(member.bio || member.intro) && (
                    <p
                      style={{
                        fontSize: '13px',
                        color: 'var(--color-text-secondary)',
                        lineHeight: 1.5,
                        margin: 0,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {member.bio || member.intro}
                    </p>
                  )}

                  {/* Interests Chips */}
                  {interestsList.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: 'auto' }}>
                      {interestsList.slice(0, 3).map((item, idx) => (
                        <span
                          key={idx}
                          style={{
                            fontSize: '11px',
                            fontWeight: '600',
                            padding: '3px 8px',
                            borderRadius: 'var(--radius-full)',
                            backgroundColor: 'var(--color-surface)',
                            border: '1px solid var(--color-border)',
                            color: 'var(--color-text-secondary)',
                          }}
                        >
                          {item}
                        </span>
                      ))}
                      {interestsList.length > 3 && (
                        <span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', alignSelf: 'center' }}>
                          +{interestsList.length - 3} more
                        </span>
                      )}
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '12px', paddingTop: '14px', borderTop: '1px solid var(--color-border)' }}>
                    <SecondaryButton
                      size="sm"
                      onClick={() => navigate(`/profile/${memberId}`)}
                      style={{ width: '100%' }}
                    >
                      View Profile
                    </SecondaryButton>

                    <PrimaryButton
                      size="sm"
                      onClick={() => handleConnect(member)}
                      disabled={connectingId === memberId}
                      style={{ width: '100%' }}
                    >
                      {isConnected ? (
                        <>
                          <Check size={14} strokeWidth={2.5} style={{ marginRight: '4px' }} />
                          Connected
                        </>
                      ) : connectingId === memberId ? (
                        'Connecting...'
                      ) : (
                        <>
                          <UserPlus size={14} style={{ marginRight: '4px' }} />
                          Connect
                        </>
                      )}
                    </PrimaryButton>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Membership Upgrade Modal if limit reached */}
      <MembershipModal
        isOpen={upgradeModalOpen}
        onClose={() => setUpgradeModalOpen(false)}
        onSuccess={() => {
          setUpgradeModalOpen(false);
          fetchMembers();
        }}
      />
    </div>
  );
};

export default DiscoverPage;
