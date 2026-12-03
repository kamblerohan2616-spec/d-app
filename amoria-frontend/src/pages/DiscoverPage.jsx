import React, { useState, useEffect } from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import {
  Heart,
  X,
  Sparkles,
  MapPin,
  Briefcase,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  Send,
  Bookmark,
  MoreVertical,
  CheckCircle2,
  Compass,
  RotateCcw,
  Crown,
} from 'lucide-react';
import discoveryApi from '../api/discoveryApi';
import safetyApi from '../api/safetyApi';
import favoriteApi from '../api/favoriteApi';
import connectionApi from '../api/connectionApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useTranslation } from '../i18n/LanguageContext';
import { PrimaryButton, SecondaryButton, IconButton } from '../components/ui/Buttons';
import { Modal, ConfirmationDialog } from '../components/ui/Overlays';
import { VerificationBadge, CompatibilityBadge, Badge } from '../components/ui/Badges';
import { EmptyState, ErrorState, SkeletonLoader } from '../components/ui/Feedback';
import { SegmentedControl } from '../components/ui/FormControls';
import { MatchCelebration } from '../components/ui/MatchCelebration';
import { MembershipModal } from '../components/ui/MembershipModal';
import { getIntentionLabel, getIntentionIcon } from '../utils/connectionCategories';

export const DiscoverPage = () => {
  const { user } = useAuth();
  const toast = useToast();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [candidates, setCandidates] = useState([]);
  const [curatedMode, setCuratedMode] = useState('all'); // 'all' | 'daily'
  const [currentIndex, setCurrentIndex] = useState(0);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [cardAnimation, setCardAnimation] = useState(null); // 'swiping-left' | 'swiping-right' | 'super-like' | null

  // Free Connection Allowance & Membership state
  const [connectionUsage, setConnectionUsage] = useState(null);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);

  // Filters state
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filters, setFilters] = useState({
    minAge: '',
    maxAge: '',
    gender: '',
    intention: '',
    maritalStatus: '',
    childrenStatus: '',
    remarriageTimeline: '',
    religion: '',
    distanceKm: '',
    section: '',
  });

  // Like with Special Note Modal state
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [likeNote, setLikeNote] = useState('');

  // Report Modal state
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState('HARASSMENT');
  const [reportDescription, setReportDescription] = useState('');

  // Block Dialog state
  const [blockDialogOpen, setBlockDialogOpen] = useState(false);

  // Mutual Match Modal state
  const [matchModalData, setMatchModalData] = useState(null);

  // Floating Hearts Micro-Interaction state
  const [floatingHearts, setFloatingHearts] = useState([]);

  const triggerFloatingHearts = () => {
    const newHearts = Array.from({ length: 6 }).map((_, i) => ({
      id: Date.now() + i,
      x: Math.floor(Math.random() * 100 - 50),
      emoji: ['❤️', '✨', '💖', '💕', '✦', '🌹'][i % 6],
      size: 18 + Math.floor(Math.random() * 8),
      delay: i * 60,
    }));
    setFloatingHearts((prev) => [...prev, ...newHearts]);
    setTimeout(() => {
      setFloatingHearts((prev) => prev.filter((h) => !newHearts.some((nh) => nh.id === h.id)));
    }, 1800);
  };

  const fetchCandidates = async (mode = curatedMode, appliedFilters = filters) => {
    setLoading(true);
    setError(null);
    try {
      if (mode === 'daily') {
        const dailyRes = await discoveryApi.getDailyIntroductions();
        if (dailyRes.success && Array.isArray(dailyRes.data) && dailyRes.data.length > 0) {
          const mapped = dailyRes.data.map((item) => ({
            ...item.profile,
            userId: item.candidateUserId || item.profile?.id,
            id: item.candidateUserId || item.profile?.id,
            compatibilityScore: item.compatibilityScore,
            compatibilityLabel: item.compatibilityLabel,
            relationshipIntentions: item.relationshipIntentions,
            coreValuesFamily: item.coreValuesFamily,
            lifestylePillar: item.lifestylePillar,
            interestsScore: item.interestsScore,
            proximityScore: item.proximityScore,
            whyConnect: item.whyConnect,
            distanceKm: item.distanceKm,
            photos: item.profile?.photos || [],
            primaryPhotoUrl: item.profile?.primaryPhotoUrl,
          }));
          setCandidates(mapped);
          setCurrentIndex(0);
          setPhotoIndex(0);
          return;
        }
      }

      const queryFilters = {
        ...appliedFilters,
        allProfiles: mode === 'all',
        includeInteracted: mode === 'all',
      };
      const res = await discoveryApi.getCandidates(queryFilters);
      if (res.success && Array.isArray(res.data)) {
        setCandidates(res.data);
        setCurrentIndex(0);
        setPhotoIndex(0);
      } else {
        setError(res.message || 'Unable to retrieve introductions.');
      }
    } catch {
      setError('Connection interrupted. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidates('all');
  }, []);

  const currentCandidate = candidates[currentIndex] || null;

  // Check favorite status for candidate
  useEffect(() => {
    let isMounted = true;
    if (currentCandidate) {
      const candidateId = currentCandidate.userId || currentCandidate.id;
      favoriteApi.checkFavorite(candidateId).then((res) => {
        if (isMounted && res.success) {
          setIsFavorite(!!res.data);
        }
      }).catch(() => {});
    }
    return () => {
      isMounted = false;
    };
  }, [currentCandidate]);

  const handleNextCandidate = () => {
    setCurrentIndex((prev) => prev + 1);
    setPhotoIndex(0);
    setIsFavorite(false);
  };

  const fetchConnectionUsage = async () => {
    if (!user) {
      setConnectionUsage(null);
      return;
    }
    try {
      const res = await connectionApi.getUsage();
      if (res.success && res.data) {
        setConnectionUsage(res.data);
      }
    } catch {
      // Ignored
    }
  };

  useEffect(() => {
    fetchConnectionUsage();
  }, [user]);

  // Connect / Like flow
  const handleLike = async (note = '') => {
    // 1. Authentication check
    if (!user) {
      toast.info('Please sign in or create an account to send connection requests.');
      navigate('/login', { state: { from: '/discover' } });
      return;
    }

    if (!currentCandidate || actionLoading) return;

    // 2. Free connection allowance check
    if (connectionUsage && !connectionUsage.membership?.isPremium && connectionUsage.remaining <= 0) {
      setUpgradeModalOpen(true);
      return;
    }

    setActionLoading(true);

    try {
      const candidateId = currentCandidate.userId || currentCandidate.id;
      const res = await connectionApi.sendRequest(candidateId, note);
      if (res.success) {
        triggerFloatingHearts();

        // Decrement remaining allowance immediately
        if (res.data?.usage) {
          setConnectionUsage(res.data.usage);
        } else {
          setConnectionUsage((prev) => prev ? {
            ...prev,
            used: prev.used + 1,
            remaining: Math.max(0, prev.remaining - 1),
          } : prev);
        }

        if (res.data?.match || res.data?.isMatch) {
          // Mutual match!
          setMatchModalData({
            match: res.data.match || res.data.matchDetails,
            candidate: currentCandidate,
          });
          handleNextCandidate();
        } else {
          toast.success(note ? 'Special note & connection request sent.' : 'Connection request sent successfully.');
          setCardAnimation('swiping-right');
          setTimeout(() => {
            handleNextCandidate();
            setCardAnimation(null);
          }, 240);
        }
      } else {
        if (res.code === 'FORBIDDEN' || res.message?.includes('5 free connections')) {
          setUpgradeModalOpen(true);
          toast.error("You've used all 5 free connections. Upgrade to Premium to continue connecting.");
        } else {
          toast.error(res.message || 'Failed to send connection request.');
        }
      }
    } catch (err) {
      if (err.response?.status === 403 || err.response?.data?.message?.includes('5 free connections')) {
        setUpgradeModalOpen(true);
        toast.error("You've used all 5 free connections. Upgrade to Premium to continue connecting.");
      } else if (err.response?.status === 409) {
        toast.info('You have already sent a connection request to this member.');
      } else {
        toast.error(err.response?.data?.message || 'Network error. Please retry.');
      }
    } finally {
      setActionLoading(false);
      setNoteModalOpen(false);
      setLikeNote('');
    }
  };

  // Pass flow
  const handlePass = async () => {
    if (!currentCandidate || actionLoading) return;
    setActionLoading(true);

    try {
      const candidateId = currentCandidate.userId || currentCandidate.id;
      const res = await discoveryApi.pass(candidateId);
      if (res.success) {
        setCardAnimation('swiping-left');
        setTimeout(() => {
          handleNextCandidate();
          setCardAnimation(null);
        }, 240);
      } else {
        toast.error(res.message || 'Unable to pass profile.');
      }
    } catch {
      toast.error('Network error.');
    } finally {
      setActionLoading(false);
    }
  };

  // Favorite toggle flow
  const handleToggleFavorite = async () => {
    if (!currentCandidate) return;
    const candidateId = currentCandidate.userId || currentCandidate.id;

    try {
      if (isFavorite) {
        await favoriteApi.removeFavorite(candidateId);
        setIsFavorite(false);
        toast.info('Removed from saved profiles.');
      } else {
        await favoriteApi.addFavorite(candidateId);
        setIsFavorite(true);
        toast.success('Saved to your favorites.');
      }
    } catch {
      toast.error('Could not update favorites.');
    }
  };

  // Block flow
  const handleBlockConfirm = async () => {
    if (!currentCandidate) return;
    try {
      const candidateId = currentCandidate.userId || currentCandidate.id;
      const res = await safetyApi.blockUser(candidateId, 'Blocked from discovery');
      if (res.success) {
        toast.info('Member has been blocked.');
        handleNextCandidate();
      } else {
        toast.error(res.message || 'Failed to block member.');
      }
    } catch {
      toast.error('Network error.');
    } finally {
      setBlockDialogOpen(false);
    }
  };

  // Report flow
  const handleReportSubmit = async (e) => {
    e.preventDefault();
    if (!currentCandidate) return;

    try {
      const candidateId = currentCandidate.userId || currentCandidate.id;
      const res = await safetyApi.reportUser({
        reportedUserId: candidateId,
        reason: reportReason,
        description: reportDescription,
      });

      if (res.success) {
        toast.success('Report submitted to Trust & Safety desk.');
        setReportModalOpen(false);
        setReportDescription('');
        handleNextCandidate();
      } else {
        toast.error(res.message || 'Failed to submit report.');
      }
    } catch {
      toast.error('Network error submitting report.');
    }
  };

  // Photo navigation
  const photos = currentCandidate?.photos && currentCandidate.photos.length > 0
    ? currentCandidate.photos.map((p) => (typeof p === 'string' ? p : p.photoUrl))
    : currentCandidate?.primaryPhotoUrl
    ? [currentCandidate.primaryPhotoUrl]
    : ['https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=800'];

  const currentPhoto = photos[photoIndex] || photos[0];

  const handlePrevPhoto = (e) => {
    e.stopPropagation();
    setPhotoIndex((prev) => (prev > 0 ? prev - 1 : photos.length - 1));
  };

  const handleNextPhoto = (e) => {
    e.stopPropagation();
    setPhotoIndex((prev) => (prev < photos.length - 1 ? prev + 1 : 0));
  };

  const candidateName = currentCandidate
    ? (currentCandidate.name || `${currentCandidate.firstName || 'Member'} ${currentCandidate.lastName || ''}`.trim())
    : '';

  const compatibilityScore = currentCandidate?.compatibilityScore ?? null;

  // Real 5 Pillar breakdown from compatibility evaluation
  const pillars = [
    { label: t('compatibility.intentions', 'Relationship Intentions'), weight: '30%', score: currentCandidate?.relationshipIntentions ?? null },
    { label: t('compatibility.family', 'Core Values & Family'), weight: '25%', score: currentCandidate?.coreValuesFamily ?? null },
    { label: t('compatibility.lifestyle', 'Lifestyle Rhythms'), weight: '20%', score: currentCandidate?.lifestylePillar ?? null },
    { label: t('compatibility.interests', 'Passions & Shared Interests'), weight: '15%', score: currentCandidate?.interestsScore ?? null },
    { label: t('compatibility.proximity', 'Local Proximity'), weight: '10%', score: currentCandidate?.proximityScore ?? null },
  ];

  return (
    <div className="discover-page-container">
      {/* Editorial Curator Header */}
      <div style={{ textAlign: 'center', marginBottom: '18px' }} className="discover-editorial-header">
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '3px 12px', borderRadius: 'var(--radius-full)', backgroundColor: 'var(--color-accent-gold-soft)', border: '1px solid var(--color-accent-gold-border)', marginBottom: '8px' }}>
          <Sparkles size={12} color="var(--color-accent-gold)" />
          <span style={{ fontSize: '10.5px', fontWeight: '700', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-accent-gold-text)', fontFamily: 'var(--font-family-brand)' }}>
            Curated with Intention
          </span>
        </div>
        <h1 style={{ fontFamily: 'var(--font-family-serif)', fontSize: '28px', fontWeight: '600', color: 'var(--color-text-primary)', letterSpacing: '-0.015em', margin: 0, lineHeight: 1.2 }}>
          Today’s Resonances
        </h1>
        <p style={{ fontFamily: 'var(--font-family-editorial)', fontSize: '15px', fontStyle: 'italic', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
          {candidates.length > 0 ? `Candidate ${currentIndex + 1} of ${candidates.length} • Foundational alignment for committed partnership` : 'Discovering intentional matches'}
        </p>

        {/* Free Connection Allowance Counter / Premium Status Pill */}
        {user && connectionUsage && (
          <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 14px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: connectionUsage.membership?.isPremium
                  ? 'rgba(197, 160, 89, 0.12)'
                  : connectionUsage.remaining === 0
                  ? 'rgba(184, 50, 79, 0.1)'
                  : 'rgba(232, 229, 221, 0.5)',
                border: connectionUsage.membership?.isPremium
                  ? '1px solid rgba(197, 160, 89, 0.4)'
                  : connectionUsage.remaining === 0
                  ? '1px solid rgba(184, 50, 79, 0.35)'
                  : '1px solid rgba(232, 229, 221, 0.95)',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
              onClick={() => navigate('/membership')}
              title={
                connectionUsage.membership?.isPremium
                  ? 'Unlimited intentional connections with Premium'
                  : `Free connections remaining: ${connectionUsage.remaining}/${connectionUsage.freeLimit} • Click to upgrade`
              }
            >
              {connectionUsage.membership?.isPremium ? (
                <>
                  <Sparkles size={13} color="#C5A059" />
                  <span style={{ fontSize: '12px', fontWeight: '700', color: '#8F6B2A' }}>
                    Premium Member • Unlimited Connections
                  </span>
                </>
              ) : (
                <>
                  <Heart size={13} color={connectionUsage.remaining === 0 ? '#B8324F' : 'var(--color-accent-rose)'} />
                  <span
                    style={{
                      fontSize: '12px',
                      fontWeight: '700',
                      color: connectionUsage.remaining === 0 ? '#B8324F' : 'var(--color-text-primary)',
                    }}
                  >
                    Free connections remaining: {connectionUsage.remaining}/{connectionUsage.freeLimit}
                  </span>
                  {connectionUsage.remaining === 0 && (
                    <span
                      style={{
                        fontSize: '10px',
                        fontWeight: '800',
                        textTransform: 'uppercase',
                        padding: '2px 7px',
                        borderRadius: 'var(--radius-full)',
                        backgroundColor: '#B8324F',
                        color: '#FFFFFF',
                        letterSpacing: '0.04em',
                      }}
                    >
                      Upgrade
                    </span>
                  )}
                </>
              )}
            </div>

            {/* Instant Buy Now Button directly on Discover main page */}
            {(!connectionUsage.membership?.isPremium) && (
              <NavLink
                to="/membership"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 14px',
                  borderRadius: 'var(--radius-full)',
                  background: 'linear-gradient(135deg, #B8324F 0%, #D43D61 100%)',
                  color: '#FFFFFF',
                  fontWeight: '700',
                  fontSize: '12.5px',
                  textDecoration: 'none',
                  boxShadow: '0 2px 10px rgba(184, 50, 79, 0.35)',
                  transition: 'all 0.2s ease',
                  whiteSpace: 'nowrap',
                }}
                title="Instant Upgrade to Premium"
              >
                <Crown size={14} />
                <span>Buy Now (₹199)</span>
              </NavLink>
            )}
          </div>
        )}
      </div>

      {/* Mode Switcher & Filter Trigger */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          marginBottom: '16px',
          width: '100%',
          boxSizing: 'border-box',
        }}
        className="discover-top-controls"
      >
        <SegmentedControl
          fullWidth
          style={{ flex: 1, minWidth: 0 }}
          options={[
            { value: 'daily', label: t('discover.dailyCurated', "Curated (Top 5)"), icon: Sparkles },
            { value: 'all', label: t('discover.exploreAll', 'Explore All'), icon: Compass },
          ]}
          value={curatedMode}
          onChange={(newMode) => {
            setCuratedMode(newMode);
            fetchCandidates(newMode);
          }}
        />

        <button
          type="button"
          onClick={() => setFiltersOpen(true)}
          className="discover-filter-btn"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '8px 14px',
            borderRadius: 'var(--radius-full)',
            border: '1.5px solid var(--color-border)',
            backgroundColor: '#FFFFFF',
            color: 'var(--color-text-secondary)',
            fontSize: '13px',
            fontFamily: 'var(--font-family-brand)',
            fontWeight: '600',
            cursor: 'pointer',
            height: '40px',
            flexShrink: 0,
            boxSizing: 'border-box',
            transition: 'all var(--transition-fast)',
          }}
          title="Filter candidates"
          aria-label="Filter candidates"
        >
          <SlidersHorizontal size={15} style={{ flexShrink: 0 }} />
          <span>{t('common.filter', 'Filter')}</span>
        </button>
      </div>

      {/* Zero Free Connections Upgrade Alert Banner */}
      {user && connectionUsage && !connectionUsage.membership?.isPremium && connectionUsage.remaining === 0 && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            padding: '12px 18px',
            marginBottom: '18px',
            borderRadius: 'var(--radius-xl, 16px)',
            backgroundColor: '#FFF7F8',
            border: '1.5px solid rgba(184, 50, 79, 0.28)',
            boxShadow: '0 4px 16px rgba(184, 50, 79, 0.08)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: 'var(--radius-full)', backgroundColor: 'rgba(184, 50, 79, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Heart size={16} color="#B8324F" />
            </div>
            <div>
              <div style={{ fontSize: '13px', fontWeight: '700', color: '#1A1817' }}>
                You've used all 5 free connections
              </div>
              <div style={{ fontSize: '12px', color: '#6A655F' }}>
                Upgrade to Premium to continue connecting with intentional candidates.
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setUpgradeModalOpen(true)}
            style={{
              padding: '8px 16px',
              borderRadius: 'var(--radius-full)',
              background: 'linear-gradient(135deg, #B8324F 0%, #D84A6E 100%)',
              color: '#FFFFFF',
              border: 'none',
              fontSize: '12px',
              fontWeight: '700',
              cursor: 'pointer',
              flexShrink: 0,
              boxShadow: '0 4px 12px rgba(184, 50, 79, 0.25)',
              whiteSpace: 'nowrap',
            }}
          >
            Upgrade to Premium
          </button>
        </div>
      )}

      {/* Main Discover Content Area */}
      {loading ? (
        <SkeletonLoader type="discover" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => fetchCandidates(curatedMode)} />
      ) : !currentCandidate ? (
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', padding: '36px 24px', textAlign: 'center', boxShadow: 'var(--shadow-card)' }}>
          <EmptyState
            icon={Sparkles}
            title={curatedMode === 'daily' ? t('discover.noCuratedTitle', 'No More Daily Introductions') : t('discover.allPassedTitle', 'No Matching Profiles Available')}
            description={curatedMode === 'daily' ? t('discover.noCuratedDesc', 'You have reviewed all of your curated introductions for today. New introductions are generated every 24 hours.') : Object.values(filters).some(Boolean) ? 'No candidates match your current filter criteria. Try resetting filters to explore all eligible members.' : t('discover.allPassedDesc', 'Broaden your search preferences or check back later.')}
            actionLabel={curatedMode === 'daily' ? t('discover.noCuratedCta', 'Explore All Recommendations') : Object.values(filters).some(Boolean) ? 'Reset Filters' : t('common.retry', 'Refresh Introductions')}
            onAction={() => {
              if (curatedMode === 'daily') {
                setCuratedMode('all');
                fetchCandidates('all');
              } else if (Object.values(filters).some(Boolean)) {
                const emptyFilters = {
                  minAge: '', maxAge: '', gender: '', intention: '',
                  maritalStatus: '', childrenStatus: '', remarriageTimeline: '',
                  religion: '', distanceKm: '', section: ''
                };
                setFilters(emptyFilters);
                fetchCandidates('all', emptyFilters);
              } else {
                fetchCandidates('all');
              }
            }}
          />
        </div>
      ) : (
        /* The Signature Editorial Profile Card */
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-2xl)',
            border: '1px solid rgba(232, 229, 221, 0.85)',
            boxShadow: 'var(--shadow-luxury)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            position: 'relative',
            animation: cardAnimation === 'swiping-right'
              ? 'cardSwipeRight 260ms ease-out forwards'
              : cardAnimation === 'swiping-left'
              ? 'cardSwipeLeft 260ms ease-out forwards'
              : cardAnimation === 'super-like'
              ? 'cardSuperLike 260ms ease-out forwards'
              : 'fadeIn var(--transition-base)',
          }}
          className="discover-signature-card"
        >
          {/* Photo Area with Segmented Bar and Cinematic Gradient */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              aspectRatio: '4/4.8',
              maxHeight: '490px',
              backgroundColor: '#EDEAE3',
              overflow: 'hidden',
              userSelect: 'none',
            }}
          >
            <img
              src={currentPhoto}
              alt={candidateName}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=800';
              }}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                display: 'block',
              }}
            />

            {/* Cinematic Bottom Gradient Overlay */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(180deg, rgba(20,24,28,0.02) 0%, rgba(20,24,28,0.20) 50%, rgba(20,24,28,0.88) 100%)',
                pointerEvents: 'none',
                zIndex: 1,
              }}
            />

            {/* Segmented photo indicators */}
            {photos.length > 1 && (
              <div
                style={{
                  position: 'absolute',
                  top: '12px',
                  left: '12px',
                  right: '12px',
                  display: 'flex',
                  gap: '4px',
                  zIndex: 2,
                }}
              >
                {photos.map((_, idx) => (
                  <div
                    key={idx}
                    style={{
                      flex: 1,
                      height: '3px',
                      borderRadius: 'var(--radius-full)',
                      backgroundColor: idx === photoIndex ? '#FFFFFF' : 'rgba(255, 255, 255, 0.45)',
                      boxShadow: idx === photoIndex ? '0 0 8px rgba(255, 255, 255, 0.9)' : '0 1px 3px rgba(0, 0, 0, 0.4)',
                      transition: 'all 0.3s ease',
                    }}
                  />
                ))}
              </div>
            )}

            {/* Tap Left / Right Photo Arrows */}
            {photos.length > 1 && (
              <>
                <div
                  onClick={handlePrevPhoto}
                  style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    left: 0,
                    width: '30%',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    paddingLeft: '12px',
                    zIndex: 3,
                  }}
                >
                  <div style={{ width: '32px', height: '32px', borderRadius: 'var(--radius-full)', backgroundColor: 'rgba(0,0,0,0.35)', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }}>
                    <ChevronLeft size={20} />
                  </div>
                </div>

                <div
                  onClick={handleNextPhoto}
                  style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    right: 0,
                    width: '30%',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    paddingRight: '12px',
                    zIndex: 3,
                  }}
                >
                  <div style={{ width: '32px', height: '32px', borderRadius: 'var(--radius-full)', backgroundColor: 'rgba(0,0,0,0.35)', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }}>
                    <ChevronRight size={20} />
                  </div>
                </div>
              </>
            )}

            {/* Top Badges Floating Over Photo */}
            <div
              style={{
                position: 'absolute',
                top: photos.length > 1 ? '24px' : '14px',
                left: '14px',
                right: '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                zIndex: 2,
                pointerEvents: 'none',
              }}
            >
              <CompatibilityBadge
                score={compatibilityScore}
                tier={currentCandidate.compatibilityLabel}
                size="md"
              />
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', pointerEvents: 'auto' }}>
                {currentCandidate?.liked && (
                  <span style={{ fontSize: '11px', fontWeight: '700', padding: '3px 8px', borderRadius: 'var(--radius-full)', backgroundColor: 'rgba(184, 50, 79, 0.85)', color: '#FFFFFF', backdropFilter: 'blur(4px)' }}>
                    Connected
                  </span>
                )}
                {!currentCandidate?.liked && currentCandidate?.previousAction === 'PASS' && (
                  <span style={{ fontSize: '11px', fontWeight: '700', padding: '3px 8px', borderRadius: 'var(--radius-full)', backgroundColor: 'rgba(0, 0, 0, 0.65)', color: '#FFFFFF', backdropFilter: 'blur(4px)' }}>
                    Passed
                  </span>
                )}
                <VerificationBadge status={currentCandidate?.verificationStatus || (currentCandidate?.isVerified ? 'APPROVED' : 'NOT_SUBMITTED')} size="md" showText={false} />
              </div>
            </div>

            {/* Bottom Hero Typography Over Photo */}
            <div
              style={{
                position: 'absolute',
                bottom: '16px',
                left: '18px',
                right: '18px',
                zIndex: 2,
                pointerEvents: 'none',
              }}
            >
              <h2
                onClick={() => navigate(`/profile/${currentCandidate.userId || currentCandidate.id}`)}
                style={{
                  fontFamily: 'var(--font-family-serif)',
                  fontSize: '29px',
                  fontWeight: '600',
                  color: '#FFFFFF',
                  letterSpacing: '-0.015em',
                  textShadow: '0 2px 10px rgba(0,0,0,0.5)',
                  lineHeight: 1.15,
                  pointerEvents: 'auto',
                  cursor: 'pointer',
                  margin: 0,
                }}
              >
                {candidateName}{currentCandidate.age ? `, ${currentCandidate.age}` : ''}
              </h2>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '6px', color: 'rgba(255, 255, 255, 0.94)', fontSize: '13px' }}>
                {(currentCandidate.profession || currentCandidate.occupation) && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>
                    <Briefcase size={14} color="#FFFFFF" />
                    <span>{currentCandidate.profession || currentCandidate.occupation}</span>
                  </span>
                )}
                {(currentCandidate.location || currentCandidate.city) && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>
                    <MapPin size={14} color="#FFFFFF" />
                    <span>{currentCandidate.location || currentCandidate.city}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Profile Details — Seamless Fluid Editorial Sections */}
          <div
            style={{
              padding: '24px 22px 28px 22px',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
              width: '100%',
              boxSizing: 'border-box',
              minWidth: 0,
            }}
            className="discover-details-padding"
          >
            {/* Intentional Purpose Ribbon */}
            {currentCandidate.relationshipIntention && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-lg)',
                  backgroundColor: '#FFF9FA',
                  border: '1px solid rgba(184, 50, 79, 0.14)',
                  boxShadow: '0 2px 8px rgba(184, 50, 79, 0.04)',
                }}
              >
                <div style={{ width: '36px', height: '36px', borderRadius: 'var(--radius-full)', backgroundColor: 'var(--color-primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '18px' }}>
                  {getIntentionIcon(currentCandidate.relationshipIntention)}
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <span style={{ fontSize: '10.5px', textTransform: 'uppercase', letterSpacing: '0.07em', fontWeight: '700', color: 'var(--color-primary)', display: 'block', fontFamily: 'var(--font-family-brand)' }}>
                    Connection Purpose
                  </span>
                  <span style={{ fontSize: '14.5px', fontWeight: '600', color: 'var(--color-text-primary)', fontFamily: 'var(--font-family-serif)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>
                    Seeking {getIntentionLabel(currentCandidate.relationshipIntention)}
                  </span>
                </div>
              </div>
            )}

            {/* Literary Bio Feature Quote */}
            {(currentCandidate.intro || currentCandidate.bio) && (
              <div style={{ position: 'relative', padding: '10px 4px 6px 4px' }}>
                <span style={{
                  fontFamily: 'var(--font-family-serif)',
                  fontSize: '48px',
                  lineHeight: '1',
                  color: 'var(--color-primary)',
                  opacity: 0.22,
                  position: 'absolute',
                  top: '-6px',
                  left: '-2px',
                  userSelect: 'none',
                  pointerEvents: 'none',
                }}>“</span>
                <p style={{
                  fontFamily: 'var(--font-family-serif)',
                  fontSize: '15.5px',
                  fontStyle: 'italic',
                  lineHeight: '1.75',
                  color: 'var(--color-text-primary)',
                  position: 'relative',
                  zIndex: 1,
                  paddingLeft: '20px',
                  overflowWrap: 'anywhere',
                  wordBreak: 'break-word',
                  margin: 0,
                }}>
                  {currentCandidate.intro || currentCandidate.bio}
                </p>
              </div>
            )}

            {/* Harmonic Resonance (5-Pillar Compatibility Visual Spectrum) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', width: '100%', boxSizing: 'border-box' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(184, 50, 79, 0.08)', paddingBottom: '10px' }}>
                <div>
                  <span style={{ fontFamily: 'var(--font-family-serif)', fontSize: '16px', fontWeight: '600', color: 'var(--color-text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Sparkles size={16} color="var(--color-accent-gold)" />
                    Harmonic Resonance
                  </span>
                  <span style={{ fontSize: '11.5px', color: 'var(--color-text-tertiary)', marginTop: '2px', display: 'block' }}>
                    Foundational alignment across 5 life pillars
                  </span>
                </div>
                {compatibilityScore && (
                  <span style={{
                    fontFamily: 'var(--font-family-brand)',
                    fontSize: '12.5px',
                    fontWeight: '700',
                    color: 'var(--color-primary)',
                    backgroundColor: 'var(--color-primary-soft)',
                    padding: '3px 10px',
                    borderRadius: 'var(--radius-full)',
                    border: '1px solid var(--color-primary-border)',
                  }}>
                    {compatibilityScore}% Match
                  </span>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%', boxSizing: 'border-box' }}>
                {pillars.map((p, idx) => (
                  <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '4px', width: '100%', minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px', fontSize: '12px', color: 'var(--color-text-secondary)', width: '100%', minWidth: 0 }}>
                      <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: 'var(--font-family-body)' }}>
                        {p.label} <span style={{ color: 'var(--color-text-tertiary)', fontSize: '11px' }}>({p.weight})</span>
                      </span>
                      <span style={{ fontWeight: '600', color: p.score !== null ? 'var(--color-text-primary)' : 'var(--color-text-tertiary)', flexShrink: 0 }}>
                        {p.score !== null ? `${p.score}%` : t('compatibility.notEnoughData', 'Evaluating')}
                      </span>
                    </div>
                    <div style={{ width: '100%', height: '6px', backgroundColor: '#F4F1EA', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                      <div
                        style={{
                          width: p.score !== null ? `${p.score}%` : '0%',
                          height: '100%',
                          background: p.score !== null && p.score >= 80 ? 'linear-gradient(90deg, #C5A059 0%, #B8324F 100%)' : 'var(--color-primary)',
                          boxShadow: p.score !== null && p.score >= 80 ? '0 0 8px rgba(184, 50, 79, 0.3)' : 'none',
                          borderRadius: 'var(--radius-full)',
                          transition: 'width 0.6s ease',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Why You May Resonate (What Draws You Together) */}
            {currentCandidate.whyConnect && currentCandidate.whyConnect.length > 0 && (
              <div
                style={{
                  padding: '16px 18px',
                  borderRadius: 'var(--radius-xl)',
                  background: 'linear-gradient(135deg, #FAF7F0 0%, #FFF5F7 100%)',
                  border: '1px solid rgba(197, 160, 89, 0.22)',
                  boxShadow: '0 4px 16px rgba(197, 160, 89, 0.05)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  width: '100%',
                  boxSizing: 'border-box',
                  minWidth: 0,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-accent-gold-text)', fontWeight: '600', fontSize: '13px', fontFamily: 'var(--font-family-serif)' }}>
                  <span>✨</span>
                  <span style={{ fontSize: '14px', fontStyle: 'italic' }}>Why You May Resonate</span>
                </div>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '6px', width: '100%', minWidth: 0, padding: 0, margin: 0 }}>
                  {currentCandidate.whyConnect.map((reason, idx) => (
                    <li key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: '1.45', width: '100%', minWidth: 0 }}>
                      <span style={{ color: 'var(--color-primary)', fontSize: '13px', lineHeight: '1.3' }}>✦</span>
                      <span style={{ minWidth: 0, overflowWrap: 'anywhere', wordBreak: 'break-word', flex: 1 }}>{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Passions & Lifestyle Badges */}
            {currentCandidate.interests && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', width: '100%', boxSizing: 'border-box' }}>
                {(Array.isArray(currentCandidate.interests) ? currentCandidate.interests : currentCandidate.interests.split(',')).map((interest, idx) => (
                  <span
                    key={idx}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      padding: '5px 12px',
                      borderRadius: 'var(--radius-full)',
                      backgroundColor: '#FAF7F2',
                      border: '1px solid #EBE6DC',
                      color: '#4F483E',
                      fontSize: '12px',
                      fontFamily: 'var(--font-family-body)',
                      fontWeight: '500',
                      transition: 'all var(--transition-fast)',
                    }}
                  >
                    {typeof interest === 'string' ? interest.trim() : interest}
                  </span>
                ))}
              </div>
            )}

            {/* Thumb-Friendly Action Suite with Floating Hearts */}
            <div
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                paddingTop: '16px',
                borderTop: '1px solid rgba(184, 50, 79, 0.08)',
                width: '100%',
                boxSizing: 'border-box',
              }}
              className="discover-action-suite"
            >
              {/* Floating Hearts Particles */}
              {floatingHearts.map((heart) => (
                <span
                  key={heart.id}
                  style={{
                    position: 'absolute',
                    bottom: '50px',
                    left: `calc(50% + ${heart.x}px)`,
                    fontSize: `${heart.size}px`,
                    pointerEvents: 'none',
                    zIndex: 10,
                    animation: 'floatHeart 1.4s ease-out forwards',
                    animationDelay: `${heart.delay}ms`,
                  }}
                >
                  {heart.emoji}
                </span>
              ))}

              {/* Rewind / Previous Candidate */}
              {currentIndex > 0 && (
                <IconButton
                  icon={RotateCcw}
                  onClick={() => {
                    setCurrentIndex((prev) => Math.max(0, prev - 1));
                    setPhotoIndex(0);
                  }}
                  disabled={actionLoading}
                  label="Previous Candidate"
                  size={44}
                  variant="secondary"
                  className="discover-action-btn-icon"
                />
              )}

              {/* Pass Button */}
              <IconButton
                icon={X}
                onClick={handlePass}
                disabled={actionLoading}
                label={t('discover.pass', 'Pass with Respect')}
                size={44}
                variant="secondary"
                className="discover-action-btn-icon"
              />

              {/* Express Special Interest with Note */}
              <IconButton
                icon={Sparkles}
                onClick={() => {
                  triggerFloatingHearts();
                  setNoteModalOpen(true);
                }}
                disabled={actionLoading}
                label={t('discover.specialInterest', 'Express Special Interest')}
                size={44}
                variant="gold"
                className="discover-action-btn-icon"
              />

              {/* Connect / Like */}
              <PrimaryButton
                onClick={() => handleLike()}
                disabled={actionLoading}
                loading={actionLoading}
                icon={Heart}
                size="md"
                className="discover-connect-btn"
                style={{
                  flex: 1,
                  minWidth: 0,
                  background: 'linear-gradient(135deg, #B8324F 0%, #D84A6E 100%)',
                  boxShadow: '0 8px 24px -4px rgba(184, 50, 79, 0.38)',
                }}
              >
                {t('discover.connect', 'Connect')}
              </PrimaryButton>

              {/* Favorite Button */}
              <IconButton
                icon={Bookmark}
                onClick={handleToggleFavorite}
                label={isFavorite ? 'Remove Favorite' : 'Save Favorite'}
                size={44}
                variant={isFavorite ? 'gold' : 'secondary'}
                className="discover-action-btn-icon"
              />

              {/* More Actions (Block/Report) */}
              <button
                type="button"
                onClick={() => setReportModalOpen(true)}
                className="discover-more-btn"
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: 'var(--radius-full)',
                  border: 'none',
                  backgroundColor: 'transparent',
                  color: 'var(--color-text-tertiary)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  transition: 'all var(--transition-fast)',
                }}
                title="Safety options"
                aria-label="Safety options"
              >
                <MoreVertical size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Special Interest Note Modal */}
      <Modal
        isOpen={noteModalOpen}
        onClose={() => setNoteModalOpen(false)}
        title={t('discover.specialNoteTitle', 'Express Special Interest')}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: '1.5' }}>
            {t('discover.specialNoteDesc', 'Send a thoughtful introductory note directly with your interest. This highlights your profile respectfully.')}
          </p>

          <textarea
            value={likeNote}
            onChange={(e) => setLikeNote(e.target.value)}
            placeholder={t('discover.specialNotePlaceholder', 'Share what resonated with you about their profile or values...')}
            rows={4}
            maxLength={280}
            style={{
              width: '100%',
              padding: '12px 14px',
              borderRadius: 'var(--radius-lg)',
              border: '1.5px solid var(--color-border)',
              fontSize: '14px',
              outline: 'none',
              lineHeight: '1.5',
            }}
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <SecondaryButton onClick={() => setNoteModalOpen(false)} size="sm">
              {t('common.cancel', 'Cancel')}
            </SecondaryButton>
            <PrimaryButton
              onClick={() => handleLike(likeNote)}
              disabled={actionLoading}
              loading={actionLoading}
              icon={Send}
              size="sm"
            >
              {t('discover.specialNoteSend', 'Send Note & Express Interest')}
            </PrimaryButton>
          </div>
        </div>
      </Modal>

      {/* Mutual Match Celebration Component */}
      <MatchCelebration
        isOpen={Boolean(matchModalData)}
        onClose={() => setMatchModalData(null)}
        currentUser={user}
        matchedUser={matchModalData?.candidate}
        matchId={matchModalData?.match?.id || matchModalData?.match?.matchId}
        compatibilityScore={matchModalData?.candidate?.compatibilityScore}
        onStartChat={(mId) => {
          setMatchModalData(null);
          if (mId) {
            navigate(`/messages/${mId}`);
          } else {
            navigate('/matches');
          }
        }}
      />

            {/* Advanced Matchmaking Filter Modal */}
      {filtersOpen && (
        <Modal
          isOpen={filtersOpen}
          onClose={() => setFiltersOpen(false)}
          title="Advanced Matchmaking Filters"
          size="md"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Min Age</label>
                <input
                  type="number"
                  min="18"
                  max="99"
                  value={filters.minAge}
                  onChange={(e) => setFilters({ ...filters, minAge: e.target.value })}
                  placeholder="18"
                  style={{ width: '100%', height: '42px', padding: '0 12px', borderRadius: 'var(--radius-md)', border: '1.5px solid var(--color-border)', fontSize: '14px' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Max Age</label>
                <input
                  type="number"
                  min="18"
                  max="99"
                  value={filters.maxAge}
                  onChange={(e) => setFilters({ ...filters, maxAge: e.target.value })}
                  placeholder="65"
                  style={{ width: '100%', height: '42px', padding: '0 12px', borderRadius: 'var(--radius-md)', border: '1.5px solid var(--color-border)', fontSize: '14px' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Marital History</label>
                <select
                  value={filters.maritalStatus}
                  onChange={(e) => setFilters({ ...filters, maritalStatus: e.target.value })}
                  style={{ width: '100%', height: '42px', padding: '0 12px', borderRadius: 'var(--radius-md)', border: '1.5px solid var(--color-border)', fontSize: '13.5px', backgroundColor: '#FFFFFF' }}
                >
                  <option value="">Any History</option>
                  <option value="NEVER_MARRIED">Never Married</option>
                  <option value="DIVORCED">Divorced</option>
                  <option value="WIDOWED">Widowed</option>
                  <option value="SEPARATED">Separated</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Children Status</label>
                <select
                  value={filters.childrenStatus}
                  onChange={(e) => setFilters({ ...filters, childrenStatus: e.target.value })}
                  style={{ width: '100%', height: '42px', padding: '0 12px', borderRadius: 'var(--radius-md)', border: '1.5px solid var(--color-border)', fontSize: '13.5px', backgroundColor: '#FFFFFF' }}
                >
                  <option value="">Any Children Status</option>
                  <option value="NO_CHILDREN">No Children</option>
                  <option value="HAS_CHILDREN">Has Children</option>
                  <option value="PREFER_NOT_TO_SAY">Disclosed Later</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Relationship Intention</label>
                <select
                  value={filters.intention}
                  onChange={(e) => setFilters({ ...filters, intention: e.target.value })}
                  style={{ width: '100%', height: '42px', padding: '0 12px', borderRadius: 'var(--radius-md)', border: '1.5px solid var(--color-border)', fontSize: '13.5px', backgroundColor: '#FFFFFF' }}
                >
                  <option value="">Any Intention</option>
                  <option value="COMMITTED_RELATIONSHIP">Committed Relationship</option>
                  <option value="MARRIAGE">Marriage Minded</option>
                  <option value="LIFE_PARTNER">Lifelong Partnership</option>
                  <option value="OPEN_TO_RELATIONSHIP">Open to Relationship</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Remarriage Timeline</label>
                <select
                  value={filters.remarriageTimeline}
                  onChange={(e) => setFilters({ ...filters, remarriageTimeline: e.target.value })}
                  style={{ width: '100%', height: '42px', padding: '0 12px', borderRadius: 'var(--radius-md)', border: '1.5px solid var(--color-border)', fontSize: '13.5px', backgroundColor: '#FFFFFF' }}
                >
                  <option value="">Any Timeline</option>
                  <option value="ASAP">Ready Now</option>
                  <option value="WITHIN_1_YEAR">Within 1 Year</option>
                  <option value="WITHIN_2_YEARS">Within 2 Years</option>
                  <option value="OPEN_TO_IT">Open / Natural Pace</option>
                </select>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Distance Scope</label>
              <select
                value={filters.distanceKm}
                onChange={(e) => setFilters({ ...filters, distanceKm: e.target.value })}
                style={{ width: '100%', height: '42px', padding: '0 12px', borderRadius: 'var(--radius-md)', border: '1.5px solid var(--color-border)', fontSize: '13.5px', backgroundColor: '#FFFFFF' }}
              >
                <option value="">Any Distance (Worldwide)</option>
                <option value="15">Within 15 km (Same City)</option>
                <option value="50">Within 50 km (Metro Region)</option>
                <option value="200">Within 200 km (State)</option>
                <option value="1000">India / National</option>
              </select>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
              <button
                type="button"
                onClick={() => {
                  const reset = { minAge: '', maxAge: '', gender: '', intention: '', maritalStatus: '', childrenStatus: '', remarriageTimeline: '', religion: '', distanceKm: '', section: '' };
                  setFilters(reset);
                  setFiltersOpen(false);
                  fetchCandidates('all', reset);
                }}
                style={{ background: 'none', border: 'none', color: 'var(--color-text-secondary)', fontSize: '13px', cursor: 'pointer', textDecoration: 'underline' }}
              >
                Reset Filters
              </button>
              <div style={{ display: 'flex', gap: '10px' }}>
                <SecondaryButton size="sm" onClick={() => setFiltersOpen(false)}>Cancel</SecondaryButton>
                <PrimaryButton
                  size="sm"
                  onClick={() => {
                    setFiltersOpen(false);
                    setCuratedMode('all');
                    fetchCandidates('all', filters);
                  }}
                >
                  Apply Filters
                </PrimaryButton>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Safety Report Modal */}
      <Modal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        title="Report Member or Violation"
      >
        <form onSubmit={handleReportSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Reason</label>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              style={{ width: '100%', height: '44px', padding: '0 12px', borderRadius: 'var(--radius-md)', border: '1.5px solid var(--color-border)', fontSize: '14px' }}
            >
              <option value="HARASSMENT">Harassment or Inappropriate Behavior</option>
              <option value="SPAM">Commercial Spam or Fraud</option>
              <option value="FAKE_PROFILE">Fake Profile or Impersonation</option>
              <option value="OFFENSIVE_CONTENT">Offensive Language or Photos</option>
              <option value="OTHER">Other Reason</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Description</label>
            <textarea
              value={reportDescription}
              onChange={(e) => setReportDescription(e.target.value)}
              placeholder="Provide details to assist our Trust & Safety review..."
              rows={3}
              style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1.5px solid var(--color-border)', fontSize: '14px' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
            <button
              type="button"
              onClick={() => {
                setReportModalOpen(false);
                setBlockDialogOpen(true);
              }}
              style={{ color: 'var(--color-danger)', background: 'none', border: 'none', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}
            >
              Block Member Instead
            </button>
            <div style={{ display: 'flex', gap: '8px' }}>
              <SecondaryButton onClick={() => setReportModalOpen(false)} size="sm">Cancel</SecondaryButton>
              <PrimaryButton type="submit" size="sm">Submit Report</PrimaryButton>
            </div>
          </div>
        </form>
      </Modal>

      {/* Block Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={blockDialogOpen}
        onClose={() => setBlockDialogOpen(false)}
        onConfirm={handleBlockConfirm}
        title="Block this member?"
        description="They will no longer be able to view your profile, visit your page, or contact you."
        confirmText="Block Member"
        isDanger={true}
      />

      {/* Premium Membership Upgrade Modal */}
      <MembershipModal
        isOpen={upgradeModalOpen}
        onClose={() => setUpgradeModalOpen(false)}
        onSuccess={fetchConnectionUsage}
      />

      {/* Mobile Responsive Layout Styles */}
      <style>{`
        .discover-page-container {
          box-sizing: border-box;
          max-width: 640px;
          width: 100%;
          margin: 0 auto;
          padding: 16px 16px 36px 16px;
        }
        @media (max-width: 639px) {
          .discover-page-container {
            padding: 12px 12px 28px 12px !important;
          }
          .discover-top-controls {
            gap: 8px !important;
            margin-bottom: 14px !important;
          }
          .discover-filter-btn {
            width: 40px !important;
            height: 40px !important;
            padding: 0 !important;
            justify-content: center !important;
            border-radius: var(--radius-full) !important;
          }
          .discover-filter-btn span {
            display: none !important;
          }
          .discover-details-padding {
            padding: 18px 14px 18px 14px !important;
            gap: 16px !important;
          }
          .discover-compatibility-card {
            padding: 14px 12px !important;
          }
          .discover-compatibility-header {
            flex-wrap: wrap !important;
            gap: 4px !important;
          }
          .discover-action-suite {
            gap: 8px !important;
            padding-top: 14px !important;
          }
          .discover-action-btn-icon {
            width: 40px !important;
            height: 40px !important;
          }
          .discover-connect-btn {
            padding: 8px 12px !important;
            font-size: 13px !important;
            height: 40px !important;
            min-height: 40px !important;
          }
        }
        @media (max-width: 360px) {
          .discover-page-container {
            padding: 8px 8px 24px 8px !important;
          }
          .discover-details-padding {
            padding: 14px 10px 14px 10px !important;
          }
          .discover-action-suite {
            gap: 6px !important;
          }
          .discover-action-btn-icon {
            width: 36px !important;
            height: 36px !important;
          }
          .discover-connect-btn {
            padding: 6px 8px !important;
            font-size: 12px !important;
            height: 36px !important;
            min-height: 36px !important;
          }
          .discover-more-btn {
            width: 32px !important;
            height: 32px !important;
          }
        }
      `}</style>
    </div>
  );
};

export default DiscoverPage;
