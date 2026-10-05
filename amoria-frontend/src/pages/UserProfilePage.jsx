import React, { useState, useEffect, useRef } from 'react';
import visitorApi from '../api/visitorApi';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Heart,
  X,
  MapPin,
  Briefcase,
  GraduationCap,
  ShieldAlert,
  Ban,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import profileApi from '../api/profileApi';
import discoveryApi from '../api/discoveryApi';
import safetyApi from '../api/safetyApi';
import compatibilityApi from '../api/compatibilityApi';
import favoriteApi from '../api/favoriteApi';
import photoAccessApi from '../api/photoAccessApi';
import { Bookmark, Lock } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { VerificationBadge, CompatibilityBadge, Badge } from '../components/ui/Badges';
import { PrimaryButton, SecondaryButton, IconButton } from '../components/ui/Buttons';
import { ConfirmationDialog, Modal } from '../components/ui/Overlays';
import { SkeletonLoader, ErrorState } from '../components/ui/Feedback';

export const UserProfilePage = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [profile, setProfile] = useState(null);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [blockDialogOpen, setBlockDialogOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState('HARASSMENT');
  const [reportDescription, setReportDescription] = useState('');
  const [compatibility, setCompatibility] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [hasPhotoAccess, setHasPhotoAccess] = useState(false);
  const [requestingPhotoAccess, setRequestingPhotoAccess] = useState(false);
  const visitLoggedRef = useRef(false);

  useEffect(() => {
    const fetchUser = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await profileApi.getUserProfile(userId);
        if (res.success && res.data) {
          setProfile(res.data);
          if (!visitLoggedRef.current) {
            visitLoggedRef.current = true;
            visitorApi.recordVisit(userId).catch(() => {});
          }
          // Fetch real compatibility score
          try {
            const compatRes = await compatibilityApi.getScore(userId);
            if (compatRes.success && compatRes.data) {
              setCompatibility(compatRes.data);
            }
          } catch {
            // Compatibility score is non-critical, skip on error
          }
        } else {
          setError(res.message || 'Member profile unavailable.');
        }
      } catch {
        setError('Failed to load profile.');
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [userId]);

  const handleLike = async () => {
    try {
      const res = await discoveryApi.like(userId);
      if (res.success) {
        toast.success('Interest expressed successfully.');
      } else {
        toast.error(res.message || 'Failed to express interest.');
      }
    } catch {
      toast.error('Network error.');
    }
  };

  const handlePass = async () => {
    try {
      const res = await discoveryApi.pass(userId);
      if (res.success) {
        toast.info('Profile passed.');
        navigate(-1);
      }
    } catch {
      toast.error('Network error.');
    }
  };

  const handleBlock = async () => {
    try {
      const res = await safetyApi.blockUser(userId, 'Blocked from profile view');
      if (res.success) {
        toast.info('Member blocked.');
        navigate('/discover');
      }
    } catch {
      toast.error('Network error.');
    } finally {
      setBlockDialogOpen(false);
    }
  };

  const handleReport = async (e) => {
    e.preventDefault();
    try {
      const res = await safetyApi.reportUser({
        reportedUserId: userId,
        reason: reportReason,
        description: reportDescription.trim(),
      });
      if (res.success) {
        toast.success('Report submitted to Trust & Safety desk.');
      }
    } catch {
      toast.error('Network error.');
    } finally {
      setReportModalOpen(false);
      setReportDescription('');
    }
  };

  if (loading) {
    return (
      <div style={{ maxWidth: '780px', width: '100%', margin: '0 auto', padding: '24px 16px' }}>
        <SkeletonLoader count={1} type="card" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div style={{ maxWidth: '780px', width: '100%', margin: '0 auto', padding: '24px 16px' }}>
        <ErrorState message={error || 'Profile not found'} onRetry={() => navigate(-1)} />
      </div>
    );
  }

  const photos = [
    profile.primaryPhotoUrl,
    ...(profile.photos || []).map((p) => (typeof p === 'string' ? p : p.photoUrl || p.url)),
  ].filter(Boolean);

  const displayName = profile.firstName
    ? `${profile.firstName} ${profile.lastName || ''}`.trim()
    : profile.name || 'Member';

  return (
    <div style={{ maxWidth: '780px', width: '100%', margin: '0 auto', padding: '16px 16px 40px 16px' }}>
      {/* Top Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <button
          onClick={() => navigate(-1)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontSize: '14px',
            color: 'var(--color-text-secondary)',
            fontWeight: '600',
          }}
        >
          <ArrowLeft size={18} /> Back
        </button>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={handleToggleFavorite}
            title={isFavorite ? "Remove from favorites" : "Add to favorites"}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: '6px 12px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)',
              backgroundColor: isFavorite ? 'var(--color-primary-soft)' : '#FFFFFF',
              color: isFavorite ? 'var(--color-primary)' : 'var(--color-text-secondary)',
              fontSize: '12px',
              cursor: 'pointer',
              fontWeight: isFavorite ? '600' : '400',
            }}
          >
            <Bookmark size={14} fill={isFavorite ? 'var(--color-primary)' : 'none'} />
            {isFavorite ? 'Favorited' : 'Bookmark'}
          </button>
          <button
            onClick={() => setReportModalOpen(true)}
            title="Report member"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: '6px 12px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)',
              backgroundColor: '#FFFFFF',
              color: 'var(--color-text-secondary)',
              fontSize: '12px',
              cursor: 'pointer',
            }}
          >
            <ShieldAlert size={14} /> Report
          </button>
          <button
            onClick={() => setBlockDialogOpen(true)}
            title="Block member"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: '6px 12px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)',
              backgroundColor: '#FFFFFF',
              color: 'var(--color-danger)',
              fontSize: '12px',
              cursor: 'pointer',
            }}
          >
            <Ban size={14} /> Block
          </button>
        </div>
      </div>

      {/* Main Profile Card */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--color-border)',
          boxShadow: 'var(--shadow-card)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Photo View */}
        <div style={{ position: 'relative', width: '100%', height: '420px', backgroundColor: '#EBE8E1' }}>
          {photos.length > 0 ? (
            <img
              src={photos[photoIndex]}
              alt={displayName}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-tertiary)' }}>
              No Photo Available
            </div>
          )}

          {photos.length > 1 && (
            <>
              <button
                onClick={() => setPhotoIndex((p) => (p - 1 + photos.length) % photos.length)}
                style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '32px',
                  height: '32px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: 'rgba(255,255,255,0.85)',
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <ChevronLeft size={18} />
              </button>
              <button
                onClick={() => setPhotoIndex((p) => (p + 1) % photos.length)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '32px',
                  height: '32px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: 'rgba(255,255,255,0.85)',
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <ChevronRight size={18} />
              </button>
            </>
          )}

          {(compatibility || profile.compatibilityScore) && (
            <div style={{ position: 'absolute', top: '16px', right: '16px' }}>
              <CompatibilityBadge score={compatibility?.score ?? profile.compatibilityScore} />
            </div>
          )}
        </div>

        {/* Profile Information */}
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: '700' }}>
                {displayName}{profile.age ? `, ${profile.age}` : ''}
              </h2>
              {(profile.verified || profile.isVerified) && <VerificationBadge size="md" />}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', marginTop: '6px', color: 'var(--color-text-secondary)', fontSize: '13px' }}>
              {profile.profession && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <Briefcase size={14} color="var(--color-text-tertiary)" /> {profile.profession}
                </span>
              )}
              {profile.city && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <MapPin size={14} color="var(--color-text-tertiary)" /> {profile.city}, {profile.country}
                </span>
              )}
              {profile.education && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <GraduationCap size={14} color="var(--color-text-tertiary)" /> {profile.education}
                </span>
              )}
            </div>
          </div>

          {profile.relationshipIntention && (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 14px',
                backgroundColor: 'var(--color-primary-soft)',
                borderRadius: 'var(--radius-md)',
                fontSize: '13px',
                color: 'var(--color-primary)',
                fontWeight: '600',
                alignSelf: 'flex-start',
              }}
            >
              <Heart size={14} fill="var(--color-primary)" />
              <span>Seeking: {profile.relationshipIntention}</span>
            </div>
          )}

          {profile.bio && (
            <div
              style={{
                fontSize: '14px',
                lineHeight: '1.6',
                color: 'var(--color-text-secondary)',
                padding: '12px 16px',
                backgroundColor: 'var(--color-surface-subtle)',
                borderRadius: 'var(--radius-md)',
                borderLeft: '3px solid var(--color-primary)',
              }}
            >
              “{profile.bio}”
            </div>
          )}


          {/* Why We Connect � Real Compatibility Insights */}
          {compatibility && compatibility.whyConnect && compatibility.whyConnect.length > 0 && (
            <div
              style={{
                padding: '14px 16px',
                backgroundColor: 'var(--color-primary-soft)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-primary-light, #F2C4CE)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
                <Sparkles size={14} color="var(--color-primary)" />
                <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--color-primary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Why You Connect � {compatibility.label || 'Compatibility'}
                </span>
                <span style={{ marginLeft: 'auto', fontSize: '20px', fontWeight: '800', color: 'var(--color-primary)' }}>
                  {compatibility.score}%
                </span>
              </div>
              <ul style={{ margin: 0, padding: '0 0 0 18px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {compatibility.whyConnect.map((reason, i) => (
                  <li key={i} style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: '1.5' }}>
                    {reason}
                  </li>
                ))}
              </ul>
              {compatibility.distanceKm != null && (
                <div style={{ marginTop: '8px', fontSize: '12px', color: 'var(--color-text-tertiary)' }}>
                  ?? {compatibility.distanceKm} km apart
                </div>
              )}
            </div>
          )}

          {profile.interests && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {(typeof profile.interests === 'string'
                ? profile.interests.split(',')
                : profile.interests
              ).map((interest, idx) => (
                <Badge key={idx} variant="neutral">
                  {interest.trim()}
                </Badge>
              ))}
            </div>
          )}

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '16px',
              paddingTop: '16px',
              borderTop: '1px solid var(--color-border)',
            }}
          >
            <IconButton
              icon={X}
              onClick={handlePass}
              label="Pass with Respect"
              size={48}
              variant="secondary"
            />
            <PrimaryButton
              onClick={handleLike}
              icon={Heart}
              size="md"
              style={{ minWidth: '180px' }}
            >
              Connect
            </PrimaryButton>
          </div>
        </div>
      </div>

      {/* Block Modal */}
      <ConfirmationDialog
        isOpen={blockDialogOpen}
        onClose={() => setBlockDialogOpen(false)}
        onConfirm={handleBlock}
        title="Block this Member?"
        description="You will no longer see each other's profiles or communicate."
        confirmText="Confirm Block"
        isDanger
      />

      {/* Report Modal */}
      <Modal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        title="Report Member Profile"
        subtitle="Confidential safety review by Amoria Trust team."
      >
        <form onSubmit={handleReport} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <select
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            style={{ height: '42px', padding: '0 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
          >
            <option value="HARASSMENT">Harassment or Offensive Behavior</option>
            <option value="INAPPROPRIATE_PHOTOS">Inappropriate or Explicit Photos</option>
            <option value="SPAM_OR_SCAM">Spam, Solicitations, or Scam</option>
            <option value="UNDERAGE">Suspected Underage Profile</option>
            <option value="OTHER">Other Violation</option>
          </select>

          <textarea
            value={reportDescription}
            onChange={(e) => setReportDescription(e.target.value)}
            placeholder="Details..."
            rows={3}
            style={{ padding: '10px 12px', fontSize: '13px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <SecondaryButton onClick={() => setReportModalOpen(false)} size="sm">Cancel</SecondaryButton>
            <PrimaryButton type="submit" size="sm" style={{ backgroundColor: 'var(--color-danger)' }}>Submit</PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default UserProfilePage;



