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
} from 'lucide-react';
import profileApi from '../api/profileApi';
import discoveryApi from '../api/discoveryApi';
import safetyApi from '../api/safetyApi';
import compatibilityApi from '../api/compatibilityApi';
import favoriteApi from '../api/favoriteApi';
import photoAccessApi from '../api/photoAccessApi';
import visitorApi from '../api/visitorApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useTranslation } from '../i18n/LanguageContext';
import { VerificationBadge, CompatibilityBadge, Badge } from '../components/ui/Badges';
import { PrimaryButton, SecondaryButton, IconButton } from '../components/ui/Buttons';
import { ConfirmationDialog, Modal } from '../components/ui/Overlays';
import { SkeletonLoader, ErrorState } from '../components/ui/Feedback';
import { MatchCelebration } from '../components/ui/MatchCelebration';

export const UserProfilePage = () => {
  const { userId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const { t } = useTranslation();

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
  const visitLoggedRef = useRef(false);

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
    { label: t('compatibility.intentions', 'Relationship Intentions'), weight: '30%', score: compatibility?.relationshipIntentions ?? compatibility?.intentionsScore ?? profile?.relationshipIntentions ?? null },
    { label: t('compatibility.family', 'Core Values & Family'), weight: '25%', score: compatibility?.coreValuesFamily ?? compatibility?.valuesScore ?? profile?.coreValuesFamily ?? null },
    { label: t('compatibility.lifestyle', 'Lifestyle Rhythms'), weight: '20%', score: compatibility?.lifestyle ?? compatibility?.lifestyleScore ?? profile?.lifestylePillar ?? null },
    { label: t('compatibility.interests', 'Passions & Shared Interests'), weight: '15%', score: compatibility?.interests ?? compatibility?.interestsScore ?? profile?.interestsScore ?? null },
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
        <div style={{ padding: '0 28px 28px 28px', display: 'flex', flexDirection: 'column', gap: '24px', minWidth: 0, boxSizing: 'border-box' }} className="user-profile-content-body">
          {/* Header Info */}
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
              <h1 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '26px', fontWeight: '800', color: 'var(--color-text-primary)', wordBreak: 'break-word' }}>
                {displayName}{profile.age ? ', ' + profile.age : ''}
              </h1>
              <VerificationBadge status={profile?.verificationStatus || (profile?.isVerified ? 'APPROVED' : 'NOT_SUBMITTED')} size="md" showText={true} />
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', marginTop: '6px', color: 'var(--color-text-secondary)', fontSize: '13.5px' }}>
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

          {/* Relationship Intention */}
          {profile.relationshipIntention && (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 16px',
                backgroundColor: 'var(--color-primary-soft)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid rgba(184, 50, 79, 0.16)',
                fontSize: '13.5px',
                color: 'var(--color-primary)',
                fontWeight: '600',
                fontFamily: 'var(--font-family-brand)',
                alignSelf: 'flex-start',
                maxWidth: '100%',
                boxSizing: 'border-box',
              }}
            >
              <Heart size={15} fill="var(--color-primary)" style={{ flexShrink: 0 }} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{t('common.seeking', 'Seeking')}: {profile.relationshipIntention.replace(/_/g, ' ')}</span>
            </div>
          )}

          {/* 5-Pillar Compatibility Breakdown */}
          <div
            style={{
              padding: '20px',
              borderRadius: 'var(--radius-xl)',
              backgroundColor: 'var(--color-canvas)',
              border: '1px solid var(--color-border)',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
              boxSizing: 'border-box',
              minWidth: 0,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontFamily: 'var(--font-family-brand)', fontSize: '14px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
                {t('compatibility.pillarsTitle', '5-Pillar Compatibility Breakdown')}
              </span>
              <span style={{ fontSize: '13px', fontWeight: '700', color: score ? 'var(--color-success)' : 'var(--color-text-tertiary)' }}>
                {score ? `${score}% ${t('compatibility.match', 'Match')}` : t('compatibility.evaluating', 'Compatibility Analysis')}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {pillars.map((p, idx) => (
                <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: '12px', color: 'var(--color-text-secondary)', gap: '8px' }}>
                    <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {p.label} <span style={{ color: 'var(--color-text-tertiary)' }}>({p.weight})</span>
                    </span>
                    <span style={{ fontWeight: '600', flexShrink: 0, color: p.score !== null ? 'var(--color-text-primary)' : 'var(--color-text-tertiary)' }}>
                      {p.score !== null ? `${p.score}%` : t('compatibility.notEnoughData', 'Not enough data')}
                    </span>
                  </div>
                  <div style={{ width: '100%', height: '6px', backgroundColor: 'var(--color-surface-subtle)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: p.score !== null ? `${p.score}%` : '0%',
                        height: '100%',
                        backgroundColor: p.score !== null && p.score >= 85 ? 'var(--color-success)' : 'var(--color-primary)',
                        borderRadius: 'var(--radius-full)',
                        transition: 'width 0.6s ease',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bio / Story */}
          {(profile.bio || profile.intro) && (
            <div style={{ minWidth: 0 }}>
              <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '8px', color: 'var(--color-text-primary)' }}>
                About Me
              </h3>
              <p style={{ fontSize: '14.5px', color: 'var(--color-text-secondary)', lineHeight: '1.65', overflowWrap: 'anywhere', wordBreak: 'break-word' }}>
                {profile.bio || profile.intro}
              </p>
            </div>
          )}

          {/* Interests & Passions */}
          {profile.interests && (
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '10px', color: 'var(--color-text-primary)' }}>
                Core Passions & Leisure
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {(Array.isArray(profile.interests) ? profile.interests : profile.interests.split(',')).map((interest, idx) => (
                  <Badge key={idx} variant="neutral" size="md">
                    {typeof interest === 'string' ? interest.trim() : interest}
                  </Badge>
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
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(12px)',
          borderTop: '1px solid var(--color-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '12px',
          zIndex: 'var(--z-sticky)',
          boxShadow: '0 -4px 16px rgba(28, 32, 36, 0.08)',
        }}
        className="profile-bottom-bar"
      >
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
          onClick={() => setNoteModalOpen(true)}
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
          style={{ flex: '1 1 auto', maxWidth: '240px', minWidth: 0 }}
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
