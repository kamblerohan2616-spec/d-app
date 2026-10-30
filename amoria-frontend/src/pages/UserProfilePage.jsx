import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Heart,
  X,
  MapPin,
  Briefcase,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Bookmark,
  Lock,
  Unlock,
  Send,
  Phone,
  Video,
} from 'lucide-react';
import profileApi from '../api/profileApi';
import discoveryApi from '../api/discoveryApi';
import matchApi from '../api/matchApi';
import safetyApi from '../api/safetyApi';
import compatibilityApi from '../api/compatibilityApi';
import favoriteApi from '../api/favoriteApi';
import photoAccessApi from '../api/photoAccessApi';
import visitorApi from '../api/visitorApi';
import { useAuth } from '../context/AuthContext';
import { useCall } from '../calling';
import { useToast } from '../context/ToastContext';
import { useTranslation } from '../i18n/LanguageContext';
import { VerificationBadge, CompatibilityBadge, Badge } from '../components/ui/Badges';
import { PrimaryButton, SecondaryButton, IconButton } from '../components/ui/Buttons';
import { ConfirmationDialog, Modal } from '../components/ui/Overlays';
import { SkeletonLoader, ErrorState } from '../components/ui/Feedback';
import { MatchCelebration } from '../components/ui/MatchCelebration';
import { getIntentionLabel, getIntentionIcon } from '../utils/connectionCategories';

export const UserProfilePage = () => {
  const { userId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const { t } = useTranslation();

  useEffect(() => {
    navigate('/meetups', { replace: true });
  }, [navigate]);

  const [profile, setProfile] = useState(null);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState(null);
  const [matchModalData, setMatchModalData] = useState(null);

  const [blockDialogOpen, setBlockDialogOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [likeNote, setLikeNote] = useState('');
  const [reportReason, setReportReason] = useState('HARASSMENT');
  const [reportDescription, setReportDescription] = useState('');

  const [compatibility, setCompatibility] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [hasPhotoAccess, setHasPhotoAccess] = useState(false);
  const [requestingPhotoAccess, setRequestingPhotoAccess] = useState(false);
  const [matchedRecord, setMatchedRecord] = useState(null);
  const { startCall } = useCall();
  const visitLoggedRef = useRef(false);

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

  useEffect(() => {
    let isMounted = true;

    const fetchUser = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await profileApi.getUserProfile(userId);
        if (!isMounted) return;

        if (res.success && res.data) {
          setProfile(res.data);

          // Record visit once
          if (!visitLoggedRef.current) {
            visitLoggedRef.current = true;
            visitorApi.recordVisit(userId).catch(() => {});
          }

          // Check compatibility score
          try {
            const compatRes = await compatibilityApi.getScore(userId);
            if (isMounted && compatRes.success && compatRes.data) {
              setCompatibility(compatRes.data);
            }
          } catch {
            // Non-critical
          }

          // Check favorite status
          try {
            const favRes = await favoriteApi.checkFavorite(userId);
            if (isMounted && favRes.success) {
              setIsFavorite(!!favRes.data);
            }
          } catch {
            // Non-critical
          }

          // Check private photo access
          try {
            const accessRes = await photoAccessApi.checkAccess(userId);
            if (isMounted && accessRes.success) {
              setHasPhotoAccess(!!accessRes.data);
            }
          } catch {
            // Non-critical
          }

          // Check if viewed member is an existing match for direct calling
          try {
            const matchRes = await matchApi.getMyMatches();
            if (isMounted && matchRes.success && Array.isArray(matchRes.data)) {
              const found = matchRes.data.find((m) => {
                const partner = m.matchedUser || m.otherUser || m;
                return String(partner?.id || partner?.userId) === String(userId);
              });
              if (found) {
                setMatchedRecord(found);
              }
            }
          } catch {
            // Non-critical
          }
        } else {
          setError(res.message || 'Member profile unavailable.');
        }
      } catch {
        if (isMounted) setError('Failed to load profile.');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchUser();
    return () => {
      isMounted = false;
    };
  }, [userId]);

  const handleLike = async (note = '') => {
    setActionLoading(true);
    try {
      const res = await discoveryApi.like(userId, note);
      if (res.success) {
        triggerFloatingHearts();
        if (res.data?.match || res.data?.isMatch) {
          setMatchModalData({
            match: res.data.match,
            candidate: profile,
          });
        } else {
          toast.success(note ? 'Special note & interest sent.' : 'Interest expressed successfully.');
        }
        setNoteModalOpen(false);
        setLikeNote('');
      } else {
        toast.error(res.message || 'Failed to express interest.');
      }
    } catch {
      toast.error('Network error. Please retry.');
    } finally {
      setActionLoading(false);
    }
  };

  const handlePass = async () => {
    try {
      await discoveryApi.pass(userId);
      toast.info('Member passed with respect.');
      navigate(-1);
    } catch {
      toast.error('Network error.');
    }
  };

  const handleToggleFavorite = async () => {
    try {
      if (isFavorite) {
        await favoriteApi.removeFavorite(userId);
        setIsFavorite(false);
        toast.info('Removed from saved profiles.');
      } else {
        await favoriteApi.addFavorite(userId);
        setIsFavorite(true);
        toast.success('Saved to your favorites.');
      }
    } catch {
      toast.error('Could not update favorites.');
    }
  };

  const handleRequestPhotoAccess = async () => {
    setRequestingPhotoAccess(true);
    try {
      const res = await photoAccessApi.requestAccess(userId);
      if (res.success) {
        toast.success('Photo access request sent to member.');
      } else {
        toast.info(res.message || 'Request already sent or under review.');
      }
    } catch {
      toast.error('Could not send photo access request.');
    } finally {
      setRequestingPhotoAccess(false);
    }
  };

  const handleBlockConfirm = async () => {
    try {
      const res = await safetyApi.blockUser(userId, 'Blocked from profile page');
      if (res.success) {
        toast.info('Member has been blocked.');
        navigate('/discover');
      } else {
        toast.error(res.message || 'Failed to block member.');
      }
    } catch {
      toast.error('Network error.');
    } finally {
      setBlockDialogOpen(false);
    }
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await safetyApi.reportUser({
        reportedUserId: userId,
        reason: reportReason,
        description: reportDescription,
      });

      if (res.success) {
        toast.success('Report submitted to Trust & Safety desk.');
        setReportModalOpen(false);
        setReportDescription('');
      } else {
        toast.error(res.message || 'Failed to submit report.');
      }
    } catch {
      toast.error('Network error submitting report.');
    }
  };

  if (loading) {
    return (
      <div style={{ maxWidth: '720px', width: '100%', margin: '0 auto', padding: '24px 16px' }}>
        <SkeletonLoader type="discover" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div style={{ maxWidth: '520px', width: '100%', margin: '40px auto', padding: '0 20px' }}>
        <ErrorState message={error || 'Profile not found'} onRetry={() => navigate('/discover')} />
      </div>
    );
  }

  // Format photos
  const photos = profile.photos && profile.photos.length > 0
    ? profile.photos.map((p) => (typeof p === 'string' ? p : p.photoUrl))
    : profile.primaryPhotoUrl
    ? [profile.primaryPhotoUrl]
    : ['https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=800'];

  const currentPhoto = photos[photoIndex] || photos[0];
  const displayName = profile.name || (profile.firstName ? (profile.firstName + ' ' + (profile.lastName || '')).trim() : 'Member');
  const score = compatibility?.overallScore ?? profile?.compatibilityScore ?? null;

  const pillars = [
    { label: t('compatibility.intentions', 'Community Alignment'), weight: '30%', score: compatibility?.relationshipIntentions ?? compatibility?.intentionsScore ?? profile?.relationshipIntentions ?? null },
    { label: t('compatibility.family', 'Shared Principles & Focus'), weight: '25%', score: compatibility?.coreValuesFamily ?? compatibility?.valuesScore ?? profile?.coreValuesFamily ?? null },
    { label: t('compatibility.lifestyle', 'Schedule & Collaboration'), weight: '20%', score: compatibility?.lifestyle ?? compatibility?.lifestyleScore ?? profile?.lifestylePillar ?? null },
    { label: t('compatibility.interests', 'Shared Skills & Passions'), weight: '15%', score: compatibility?.interests ?? compatibility?.interestsScore ?? profile?.interestsScore ?? null },
    { label: t('compatibility.proximity', 'Local Proximity'), weight: '10%', score: compatibility?.proximity ?? compatibility?.proximityScore ?? profile?.proximityScore ?? null },
  ];

  return (
    <div style={{ maxWidth: '720px', width: '100%', margin: '0 auto', padding: '16px 16px 88px 16px', boxSizing: 'border-box' }} className="user-profile-page-wrapper">
      {/* Top Back Navigation Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <button
          type="button"
          onClick={() => navigate(-1)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontSize: '14px',
            fontFamily: 'var(--font-family-brand)',
            fontWeight: '600',
            color: 'var(--color-text-secondary)',
          }}
        >
          <ArrowLeft size={18} />
          <span>{t('common.back', 'Back')}</span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={() => setReportModalOpen(true)}
            style={{
              padding: '6px 12px',
              borderRadius: 'var(--radius-full)',
              border: '1px solid var(--color-border)',
              backgroundColor: '#FFFFFF',
              color: 'var(--color-text-tertiary)',
              fontSize: '12px',
              cursor: 'pointer',
            }}
          >
            Safety / Report
          </button>
        </div>
      </div>

      {/* Main Profile Card */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-2xl)',
          border: '1px solid var(--color-border)',
          boxShadow: 'var(--shadow-card)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
        }}
      >
        {/* Photo Carousel Area */}
        <div style={{ position: 'relative', width: '100%', aspectRatio: '4/4.8', maxHeight: '520px', backgroundColor: '#EDEAE3' }}>
          <img
            src={currentPhoto}
            alt={displayName}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />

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
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.4)',
                  }}
                />
              ))}
            </div>
          )}

          {photos.length > 1 && (
            <>
              <div
                onClick={() => setPhotoIndex((p) => (p > 0 ? p - 1 : photos.length - 1))}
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
                <div style={{ width: '32px', height: '32px', borderRadius: 'var(--radius-full)', backgroundColor: 'rgba(0,0,0,0.35)', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ChevronLeft size={20} />
                </div>
              </div>

              <div
                onClick={() => setPhotoIndex((p) => (p < photos.length - 1 ? p + 1 : 0))}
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
                <div style={{ width: '32px', height: '32px', borderRadius: 'var(--radius-full)', backgroundColor: 'rgba(0,0,0,0.35)', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ChevronRight size={20} />
                </div>
              </div>
            </>
          )}

          <div
            style={{
              position: 'absolute',
              bottom: '16px',
              left: '16px',
              right: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              zIndex: 2,
              pointerEvents: 'none',
            }}
          >
            <CompatibilityBadge score={score} size="md" />
            <div style={{ pointerEvents: 'auto' }}>
              <VerificationBadge status={profile?.verificationStatus || (profile?.isVerified ? 'APPROVED' : 'NOT_SUBMITTED')} size="md" showText={false} />
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div style={{ padding: '0 28px 28px 28px', display: 'flex', flexDirection: 'column', gap: '22px', minWidth: 0, boxSizing: 'border-box' }} className="user-profile-content-body">
          {/* Header Info */}
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
              <h1 style={{ fontFamily: 'var(--font-family-serif)', fontSize: '30px', fontWeight: '600', color: 'var(--color-text-primary)', wordBreak: 'break-word', letterSpacing: '-0.015em', margin: 0, lineHeight: 1.2 }}>
                {displayName}{profile.age ? ', ' + profile.age : ''}
              </h1>
              <VerificationBadge status={profile?.verificationStatus || (profile?.isVerified ? 'APPROVED' : 'NOT_SUBMITTED')} size="md" showText={true} />
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '6px', color: 'var(--color-text-secondary)', fontSize: '13.5px' }}>
              {(profile.profession || profile.occupation) && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <Briefcase size={15} color="var(--color-text-tertiary)" />
                  <span>{profile.profession || profile.occupation}</span>
                </span>
              )}
              {profile.education && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <GraduationCap size={15} color="var(--color-text-tertiary)" />
                  <span>{profile.education}</span>
                </span>
              )}
              {(profile.location || profile.city) && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <MapPin size={15} color="var(--color-text-tertiary)" />
                  <span>{profile.location || profile.city}</span>
                </span>
              )}
            </div>
          </div>

          {/* Connection Purpose Ribbon */}
          {profile.relationshipIntention && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 18px',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: '#FFF9FA',
                border: '1px solid rgba(184, 50, 79, 0.14)',
                boxShadow: '0 2px 8px rgba(184, 50, 79, 0.04)',
                maxWidth: '100%',
                boxSizing: 'border-box',
              }}
            >
              <div style={{ width: '36px', height: '36px', borderRadius: 'var(--radius-full)', backgroundColor: 'var(--color-primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '18px' }}>
                {getIntentionIcon(profile.relationshipIntention)}
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <span style={{ fontSize: '10.5px', textTransform: 'uppercase', letterSpacing: '0.07em', fontWeight: '700', color: 'var(--color-primary)', display: 'block', fontFamily: 'var(--font-family-brand)' }}>
                  Community &amp; Networking Focus
                </span>
                <span style={{ fontSize: '14.5px', fontWeight: '600', color: 'var(--color-text-primary)', fontFamily: 'var(--font-family-serif)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>
                  {getIntentionLabel(profile.relationshipIntention)}
                </span>
              </div>
            </div>
          )}

          {/* Literary Bio Feature Quote */}
          {(profile.bio || profile.intro) && (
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
                fontSize: '16px',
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
                {profile.bio || profile.intro}
              </p>
            </div>
          )}

          {/* Harmonic Resonance (5-Pillar Compatibility Visual Spectrum) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', width: '100%', boxSizing: 'border-box' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(184, 50, 79, 0.08)', paddingBottom: '10px' }}>
              <div>
                <span style={{ fontFamily: 'var(--font-family-serif)', fontSize: '17px', fontWeight: '600', color: 'var(--color-text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Sparkles size={16} color="var(--color-accent-gold)" />
                  Harmonic Resonance
                </span>
                <span style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', marginTop: '2px', display: 'block' }}>
                  Foundational alignment across 5 life pillars
                </span>
              </div>
              <span style={{
                fontFamily: 'var(--font-family-brand)',
                fontSize: '13px',
                fontWeight: '700',
                color: score ? 'var(--color-primary)' : 'var(--color-text-tertiary)',
                backgroundColor: score ? 'var(--color-primary-soft)' : 'var(--color-canvas)',
                padding: '3px 12px',
                borderRadius: 'var(--radius-full)',
                border: `1px solid ${score ? 'var(--color-primary-border)' : 'var(--color-border)'}`,
              }}>
                {score ? `${score}% Match` : 'Evaluating'}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%', boxSizing: 'border-box' }}>
              {pillars.map((p, idx) => (
                <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '4px', width: '100%', minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px', fontSize: '12.5px', color: 'var(--color-text-secondary)', width: '100%', minWidth: 0 }}>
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

          {/* Core Passions & Leisure */}
          {profile.interests && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--color-text-primary)', fontFamily: 'var(--font-family-serif)', margin: 0 }}>
                Core Passions & Leisure
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {(Array.isArray(profile.interests) ? profile.interests : profile.interests.split(',')).map((interest, idx) => (
                  <span
                    key={idx}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      padding: '5px 14px',
                      borderRadius: 'var(--radius-full)',
                      backgroundColor: '#FAF7F2',
                      border: '1px solid #EBE6DC',
                      color: '#4F483E',
                      fontSize: '12.5px',
                      fontFamily: 'var(--font-family-body)',
                      fontWeight: '500',
                      transition: 'all var(--transition-fast)',
                    }}
                  >
                    {typeof interest === 'string' ? interest.trim() : interest}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Photo Gallery & Private Shield */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
                Photo Gallery
              </h3>
              <button
                type="button"
                onClick={handleRequestPhotoAccess}
                disabled={requestingPhotoAccess || hasPhotoAccess}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '5px 12px',
                  borderRadius: 'var(--radius-full)',
                  border: '1px solid var(--color-border)',
                  backgroundColor: hasPhotoAccess ? 'var(--color-success-soft)' : '#FFFFFF',
                  color: hasPhotoAccess ? 'var(--color-success)' : 'var(--color-primary)',
                  fontSize: '12px',
                  fontWeight: '600',
                  cursor: hasPhotoAccess ? 'default' : 'pointer',
                }}
              >
                {hasPhotoAccess ? <Unlock size={13} /> : <Lock size={13} />}
                <span>{hasPhotoAccess ? 'Private Photos Unlocked' : 'Request Private Shield Access'}</span>
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '10px' }}>
              {photos.map((url, idx) => (
                <div
                  key={idx}
                  onClick={() => setPhotoIndex(idx)}
                  style={{
                    aspectRatio: '1/1',
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    border: idx === photoIndex ? '2px solid var(--color-primary)' : '1px solid var(--color-border)',
                    boxShadow: idx === photoIndex ? '0 2px 8px rgba(184, 50, 79, 0.2)' : 'none',
                    transition: 'all var(--transition-fast)',
                  }}
                >
                  <img src={url} alt={'Photo ' + (idx + 1)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Thumb-Friendly Action Bar */}
      <div
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          width: '100%',
          maxWidth: '100%',
          boxSizing: 'border-box',
          padding: '12px 20px calc(14px + env(safe-area-inset-bottom, 0px)) 20px',
          backgroundColor: 'rgba(255, 255, 255, 0.96)',
          backdropFilter: 'blur(16px)',
          borderTop: '1px solid rgba(184, 50, 79, 0.10)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '12px',
          zIndex: 'var(--z-sticky)',
          boxShadow: '0 -6px 24px rgba(28, 32, 36, 0.08)',
        }}
        className="profile-bottom-bar"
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

        <IconButton
          icon={X}
          onClick={handlePass}
          label="Pass with Respect"
          size={44}
          variant="secondary"
          className="profile-bottom-btn"
        />

        <IconButton
          icon={Sparkles}
          onClick={() => {
            triggerFloatingHearts();
            setNoteModalOpen(true);
          }}
          label="Express Special Interest"
          size={44}
          variant="gold"
          className="profile-bottom-btn"
        />

        <PrimaryButton
          onClick={() => handleLike()}
          disabled={actionLoading}
          loading={actionLoading}
          icon={Heart}
          size="md"
          className="profile-connect-btn"
          style={{
            flex: '1 1 auto',
            maxWidth: '240px',
            minWidth: 0,
            background: 'linear-gradient(135deg, #B8324F 0%, #D84A6E 100%)',
            boxShadow: '0 8px 24px -4px rgba(184, 50, 79, 0.38)',
          }}
        >
          {t('discover.connect', 'Connect')}
        </PrimaryButton>

        <IconButton
          icon={Bookmark}
          onClick={handleToggleFavorite}
          label={isFavorite ? 'Remove Favorite' : 'Save Favorite'}
          size={44}
          variant={isFavorite ? 'gold' : 'secondary'}
          className="profile-bottom-btn"
        />

        {matchedRecord && (
          <>
            <button
              type="button"
              onClick={() => startCall(Number(matchedRecord.id || matchedRecord.matchId), 'AUDIO')}
              title="Start HD Audio Call"
              aria-label="Start Audio Call"
              className="profile-bottom-btn"
              style={{
                width: '44px',
                height: '44px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'var(--color-primary-soft)',
                color: 'var(--color-primary)',
                border: '1.5px solid var(--color-primary-border)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0,
                transition: 'all 0.2s ease',
              }}
            >
              <Phone size={18} />
            </button>

            <button
              type="button"
              onClick={() => startCall(Number(matchedRecord.id || matchedRecord.matchId), 'VIDEO')}
              title="Start HD Video Call"
              aria-label="Start Video Call"
              className="profile-bottom-btn"
              style={{
                width: '44px',
                height: '44px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: '#F0FDF4',
                color: '#15803D',
                border: '1.5px solid #BBF7D0',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0,
                transition: 'all 0.2s ease',
              }}
            >
              <Video size={18} />
            </button>
          </>
        )}
      </div>

      {/* Special Interest Note Modal */}
      <Modal
        isOpen={noteModalOpen}
        onClose={() => setNoteModalOpen(false)}
        title="Express Special Interest"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: '1.5' }}>
            Send a thoughtful introductory note directly with your interest.
          </p>

          <textarea
            value={likeNote}
            onChange={(e) => setLikeNote(e.target.value)}
            placeholder="Share what resonated with you about their profile or values..."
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
              Send Note & Express Interest
            </PrimaryButton>
          </div>
        </div>
      </Modal>

      {/* Report Modal */}
      <Modal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        title="Report Member or Safety Concern"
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
              Block Member
            </button>
            <div style={{ display: 'flex', gap: '8px' }}>
              <SecondaryButton onClick={() => setReportModalOpen(false)} size="sm">Cancel</SecondaryButton>
              <PrimaryButton type="submit" size="sm">Submit Report</PrimaryButton>
            </div>
          </div>
        </form>
      </Modal>

      {/* Block Dialog */}
      <ConfirmationDialog
        isOpen={blockDialogOpen}
        onClose={() => setBlockDialogOpen(false)}
        onConfirm={handleBlockConfirm}
        title="Block this member?"
        description="They will no longer be able to view your profile, visit your page, or contact you."
        confirmText="Block Member"
        isDanger={true}
      />

      {/* Mutual Match Celebration Component */}
      <MatchCelebration
        isOpen={Boolean(matchModalData)}
        onClose={() => setMatchModalData(null)}
        currentUser={user}
        matchedUser={matchModalData?.candidate}
        matchId={matchModalData?.match?.id || matchModalData?.match?.matchId}
        compatibilityScore={score}
        onStartChat={(mId) => {
          setMatchModalData(null);
          if (mId) {
            navigate(`/messages/${mId}`);
          } else {
            navigate('/matches');
          }
        }}
      />

      {/* Responsive Inline Styles for Mobile Viewports */}
      <style>{`
        @media (max-width: 640px) {
          .user-profile-page-wrapper {
            padding: 12px 12px 84px 12px !important;
          }
          .user-profile-content-body {
            padding: 0 16px 20px 16px !important;
            gap: 18px !important;
          }
          .profile-bottom-bar {
            padding: 10px 12px calc(12px + env(safe-area-inset-bottom, 0px)) 12px !important;
            gap: 8px !important;
          }
          .profile-bottom-btn {
            width: 42px !important;
            height: 42px !important;
            min-width: 42px !important;
          }
        }
        @media (max-width: 360px) {
          .user-profile-page-wrapper {
            padding: 10px 8px 80px 8px !important;
          }
          .user-profile-content-body {
            padding: 0 12px 16px 12px !important;
          }
          .profile-bottom-bar {
            padding: 8px 8px calc(10px + env(safe-area-inset-bottom, 0px)) 8px !important;
            gap: 6px !important;
          }
          .profile-bottom-btn {
            width: 38px !important;
            height: 38px !important;
            min-width: 38px !important;
          }
        }
      `}</style>
    </div>
  );
};

export default UserProfilePage;
