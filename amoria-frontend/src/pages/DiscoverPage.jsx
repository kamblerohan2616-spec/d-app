import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Heart,
  X,
  Sparkles,
  MapPin,
  Briefcase,
  GraduationCap,
  SlidersHorizontal,
  ShieldAlert,
  Ban,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  Send,
} from 'lucide-react';
import discoveryApi from '../api/discoveryApi';
import safetyApi from '../api/safetyApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PrimaryButton, SecondaryButton, IconButton } from '../components/ui/Buttons';
import { Modal, ConfirmationDialog } from '../components/ui/Overlays';
import { VerificationBadge, CompatibilityBadge, Badge } from '../components/ui/Badges';
import { EmptyState, ErrorState, SkeletonLoader } from '../components/ui/Feedback';

export const DiscoverPage = () => {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [candidates, setCandidates] = useState([]);
  const [curatedMode, setCuratedMode] = useState('daily');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState(null);

  // Filters state
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filters, setFilters] = useState({
    minAge: '',
    maxAge: '',
    gender: '',
    intention: '',
  });

  // Like with Note Modal state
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

      const res = await discoveryApi.getCandidates(appliedFilters);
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
    fetchCandidates('daily');
  }, []);

  const currentCandidate = candidates[currentIndex] || null;

  const handleNextCandidate = () => {
    setCurrentIndex((prev) => prev + 1);
    setPhotoIndex(0);
  };

  // Like flow
  const handleLike = async (note = '') => {
    if (!currentCandidate || actionLoading) return;
    setActionLoading(true);

    try {
      const res = await discoveryApi.like(currentCandidate.userId || currentCandidate.id, note);
      if (res.success) {
        if (res.data?.match || res.data?.isMatch) {
          // Mutual match!
          setMatchModalData({
            match: res.data.match,
            candidate: currentCandidate,
          });
        } else {
          toast.success(note ? 'Note & interest sent.' : 'Interest expressed.');
        }
        handleNextCandidate();
      } else {
        toast.error(res.message || 'Failed to express interest.');
      }
    } catch {
      toast.error('Network error. Please retry.');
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
      const res = await discoveryApi.pass(currentCandidate.userId || currentCandidate.id);
      if (res.success) {
        handleNextCandidate();
      } else {
        toast.error(res.message || 'Unable to pass profile.');
      }
    } catch {
      toast.error('Network error.');
    } finally {
      setActionLoading(false);
    }
  };

  // Block flow
  const handleBlockConfirm = async () => {
    if (!currentCandidate) return;
    try {
      const res = await safetyApi.blockUser(currentCandidate.userId || currentCandidate.id, 'Blocked from discovery');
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
      const res = await safetyApi.reportUser({
        reportedUserId: currentCandidate.userId || currentCandidate.id,
        reason: reportReason,
        description: reportDescription.trim(),
      });
      if (res.success) {
        toast.success('Report submitted. Amoria safety team will review promptly.');
        handleNextCandidate();
      } else {
        toast.error(res.message || 'Failed to submit report.');
      }
    } catch {
      toast.error('Network error.');
    } finally {
      setReportModalOpen(false);
      setReportDescription('');
    }
  };

  const allPhotos = currentCandidate
    ? [currentCandidate.primaryPhotoUrl, ...(currentCandidate.photos || []).map((p) => p.photoUrl || p)].filter(Boolean)
    : [];

  return (
    <div style={{ maxWidth: '780px', width: '100%', margin: '0 auto', padding: '16px 16px 32px 16px' }}>
      {/* Top Controls Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '12px',
        }}
      >
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: '700' }}>Daily Introductions</h2>
          <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
            Curated by 5-Pillar Compatibility
          </span>
        </div>

        <button
          onClick={() => setFiltersOpen(true)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '8px 14px',
            backgroundColor: '#FFFFFF',
            border: '1.5px solid var(--color-border)',
            borderRadius: 'var(--radius-lg)',
            fontSize: '13px',
            fontWeight: '600',
            fontFamily: 'var(--font-family-brand)',
            color: 'var(--color-text-primary)',
            cursor: 'pointer',
          }}
        >
          <SlidersHorizontal size={15} />
          <span>Preferences</span>
        </button>
      </div>

      {/* Mode Switcher */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        <button
          onClick={() => { setCuratedMode('daily'); fetchCandidates('daily'); }}
          style={{
            padding: '6px 14px',
            borderRadius: 'var(--radius-full)',
            fontSize: '12px',
            fontWeight: '600',
            border: '1px solid',
            borderColor: curatedMode === 'daily' ? 'var(--color-primary)' : 'var(--color-border)',
            backgroundColor: curatedMode === 'daily' ? 'var(--color-primary)' : '#FFFFFF',
            color: curatedMode === 'daily' ? '#FFFFFF' : 'var(--color-text-secondary)',
            cursor: 'pointer',
            transition: 'all var(--transition-fast)',
          }}
        >
          Today's Curated (Top 5)
        </button>
        <button
          onClick={() => { setCuratedMode('all'); fetchCandidates('all'); }}
          style={{
            padding: '6px 14px',
            borderRadius: 'var(--radius-full)',
            fontSize: '12px',
            fontWeight: '600',
            border: '1px solid',
            borderColor: curatedMode === 'all' ? 'var(--color-primary)' : 'var(--color-border)',
            backgroundColor: curatedMode === 'all' ? 'var(--color-primary)' : '#FFFFFF',
            color: curatedMode === 'all' ? '#FFFFFF' : 'var(--color-text-secondary)',
            cursor: 'pointer',
            transition: 'all var(--transition-fast)',
          }}
        >
          Explore All Recommendations
        </button>
      </div>

      {/* Main Content Area */}
      {loading ? (
        <div style={{ padding: '24px 0' }}>
          <SkeletonLoader count={1} type="card" />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={() => fetchCandidates()} />
      ) : !currentCandidate ? (
        <EmptyState
          title="No Further Introductions Today"
          description="You have reviewed all available recommendations for your current preferences. Check back later or broaden your filters."
          actionLabel="Adjust Preferences"
          onAction={() => setFiltersOpen(true)}
        />
      ) : (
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
          {/* Header Bar */}
          <div
            style={{
              padding: '12px 20px',
              backgroundColor: '#FCFBF9',
              borderBottom: '1px solid var(--color-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '12px',
              color: 'var(--color-text-secondary)',
              fontWeight: '600',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
            }}
          >
            <span>Verified Member Profile</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {currentCandidate.isVerified && <VerificationBadge size="sm" />}
              <button
                onClick={() => setReportModalOpen(true)}
                title="Report profile"
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-tertiary)', padding: '2px' }}
              >
                <ShieldAlert size={16} />
              </button>
              <button
                onClick={() => setBlockDialogOpen(true)}
                title="Block profile"
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-tertiary)', padding: '2px' }}
              >
                <Ban size={16} />
              </button>
            </div>
          </div>

          {/* Photo Frame */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: '420px',
              backgroundColor: '#EBE8E1',
              overflow: 'hidden',
            }}
          >
            {allPhotos.length > 0 ? (
              <img
                src={allPhotos[photoIndex]}
                alt={currentCandidate.name || currentCandidate.firstName}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-tertiary)' }}>
                No Photo Uploaded
              </div>
            )}

            {/* Photo Navigation */}
            {allPhotos.length > 1 && (
              <>
                <button
                  onClick={() => setPhotoIndex((p) => (p - 1 + allPhotos.length) % allPhotos.length)}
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
                  onClick={() => setPhotoIndex((p) => (p + 1) % allPhotos.length)}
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
                {/* Dots indicator */}
                <div style={{ position: 'absolute', bottom: '12px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '6px' }}>
                  {allPhotos.map((_, i) => (
                    <div
                      key={i}
                      style={{
                        width: i === photoIndex ? '18px' : '6px',
                        height: '6px',
                        borderRadius: 'var(--radius-full)',
                        backgroundColor: i === photoIndex ? '#FFFFFF' : 'rgba(255,255,255,0.5)',
                        transition: 'all 200ms ease',
                      }}
                    />
                  ))}
                </div>
              </>
            )}

            {/* Compatibility Float */}
            <div style={{ position: 'absolute', top: '16px', right: '16px' }}>
              <CompatibilityBadge
                score={currentCandidate.compatibilityScore || 50}
                tier={currentCandidate.compatibilityTier || 'New Connection'}
              />
            </div>
          </div>

          {/* Details */}
          <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <h2 style={{ fontSize: '24px', fontWeight: '700' }}>
                {currentCandidate.name || `${currentCandidate.firstName || ''} ${currentCandidate.lastName || ''}`.trim() || 'Candidate'}, {currentCandidate.age || 28}
              </h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', marginTop: '6px', color: 'var(--color-text-secondary)', fontSize: '13px' }}>
                {currentCandidate.profession && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                    <Briefcase size={14} color="var(--color-text-tertiary)" /> {currentCandidate.profession}
                  </span>
                )}
                {currentCandidate.city && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                    <MapPin size={14} color="var(--color-text-tertiary)" /> {currentCandidate.city}, {currentCandidate.country}
                  </span>
                )}
                {currentCandidate.education && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                    <GraduationCap size={14} color="var(--color-text-tertiary)" /> {currentCandidate.education}
                  </span>
                )}
              </div>
            </div>

            {/* Relationship Intention Pill */}
            {currentCandidate.relationshipIntention && (
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 14px',
                  backgroundColor: 'var(--color-primary-soft)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid rgba(184, 50, 79, 0.15)',
                  fontSize: '13px',
                  color: 'var(--color-primary)',
                  fontWeight: '600',
                  alignSelf: 'flex-start',
                }}
              >
                <Heart size={14} fill="var(--color-primary)" />
                <span>Seeking: {currentCandidate.relationshipIntention}</span>
              </div>
            )}

            {/* Introduction Bio */}
            {currentCandidate.bio && (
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
                “{currentCandidate.bio}”
              </div>
            )}

            {/* Interests Badges */}
            {currentCandidate.interests && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {(typeof currentCandidate.interests === 'string'
                  ? currentCandidate.interests.split(',')
                  : currentCandidate.interests
                ).map((item, idx) => (
                  <Badge key={idx} variant="neutral">
                    {item.trim()}
                  </Badge>
                ))}
              </div>
            )}

            {/* Action Bar */}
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
              {/* Pass with Respect */}
              <IconButton
                icon={X}
                onClick={handlePass}
                disabled={actionLoading}
                label="Pass with Respect"
                size={48}
                variant="secondary"
              />

              {/* Like with a Note (truthful - Rule 16) */}
              <IconButton
                icon={Sparkles}
                onClick={() => setNoteModalOpen(true)}
                disabled={actionLoading}
                label="Send a Note with Like"
                size={48}
                variant="gold"
              />

              {/* Direct Like */}
              <PrimaryButton
                onClick={() => handleLike()}
                loading={actionLoading}
                disabled={actionLoading}
                icon={Heart}
                size="md"
                style={{ minWidth: '180px' }}
              >
                Connect
              </PrimaryButton>
            </div>
          </div>
        </div>
      )}

      {/* Filter Modal */}
      <Modal
        isOpen={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        title="Discovery Preferences"
        subtitle="Filter your introductions to reflect intentional compatibility criteria."
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '12px', fontWeight: '600' }}>Minimum Age</label>
              <input
                type="number"
                min="18"
                max="99"
                value={filters.minAge}
                onChange={(e) => setFilters({ ...filters, minAge: e.target.value })}
                placeholder="18"
                style={{ height: '42px', padding: '0 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '12px', fontWeight: '600' }}>Maximum Age</label>
              <input
                type="number"
                min="18"
                max="99"
                value={filters.maxAge}
                onChange={(e) => setFilters({ ...filters, maxAge: e.target.value })}
                placeholder="65"
                style={{ height: '42px', padding: '0 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '12px', fontWeight: '600' }}>Gender Preference</label>
            <select
              value={filters.gender}
              onChange={(e) => setFilters({ ...filters, gender: e.target.value })}
              style={{ height: '44px', padding: '0 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', backgroundColor: '#FFFFFF' }}
            >
              <option value="">All Genders</option>
              <option value="FEMALE">Women</option>
              <option value="MALE">Men</option>
              <option value="NON_BINARY">Non-Binary</option>
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '12px', fontWeight: '600' }}>Relationship Intention</label>
            <select
              value={filters.intention}
              onChange={(e) => setFilters({ ...filters, intention: e.target.value })}
              style={{ height: '44px', padding: '0 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', backgroundColor: '#FFFFFF' }}
            >
              <option value="">All Intentions</option>
              <option value="MARRIAGE">Marriage (1–2 yrs)</option>
              <option value="LONG_TERM">Long-term Relationship</option>
              <option value="COMPANIONSHIP">Deep Companionship</option>
            </select>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
            <SecondaryButton
              onClick={() => {
                const empty = { minAge: '', maxAge: '', gender: '', intention: '' };
                setFilters(empty);
                fetchCandidates(empty);
                setFiltersOpen(false);
              }}
              size="sm"
            >
              Reset Filters
            </SecondaryButton>
            <PrimaryButton
              onClick={() => {
                setCuratedMode('all'); fetchCandidates('all', filters);
                setFiltersOpen(false);
              }}
              size="sm"
            >
              Apply Criteria
            </PrimaryButton>
          </div>
        </div>
      </Modal>

      {/* Like with a Note Modal */}
      <Modal
        isOpen={noteModalOpen}
        onClose={() => setNoteModalOpen(false)}
        title="Send a Note with Your Like"
        subtitle="Adding a thoughtful note demonstrates genuine intentionality."
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <textarea
            value={likeNote}
            onChange={(e) => setLikeNote(e.target.value)}
            placeholder="Mention a shared interest or what resonated in their profile..."
            maxLength={300}
            rows={4}
            style={{
              padding: '12px',
              fontSize: '14px',
              border: '1.5px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              outline: 'none',
              fontFamily: 'inherit',
              resize: 'none',
            }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', color: 'var(--color-text-tertiary)' }}>
              {likeNote.length} / 300 characters
            </span>
            <div style={{ display: 'flex', gap: '10px' }}>
              <SecondaryButton onClick={() => setNoteModalOpen(false)} size="sm">
                Cancel
              </SecondaryButton>
              <PrimaryButton
                onClick={() => handleLike(likeNote)}
                loading={actionLoading}
                disabled={actionLoading}
                icon={Send}
                size="sm"
              >
                Send Like & Note
              </PrimaryButton>
            </div>
          </div>
        </div>
      </Modal>

      {/* Report Modal */}
      <Modal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        title="Report Member Profile"
        subtitle="Our Trust & Safety desk reviews every report with strict confidentiality."
      >
        <form onSubmit={handleReportSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '12px', fontWeight: '600' }}>Reason for Report *</label>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              style={{ height: '42px', padding: '0 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
            >
              <option value="HARASSMENT">Harassment or Offensive Behavior</option>
              <option value="INAPPROPRIATE_PHOTOS">Inappropriate or Explicit Photos</option>
              <option value="SPAM_OR_SCAM">Spam, Solicitations, or Scam</option>
              <option value="UNDERAGE">Suspected Underage Profile</option>
              <option value="IMPERSONATION">Impersonation or Fake Profile</option>
              <option value="OTHER">Other Violation of Standards</option>
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '12px', fontWeight: '600' }}>Details (Optional)</label>
            <textarea
              value={reportDescription}
              onChange={(e) => setReportDescription(e.target.value)}
              placeholder="Provide any additional context for our safety team..."
              rows={3}
              style={{
                padding: '10px 12px',
                fontSize: '13px',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                outline: 'none',
                fontFamily: 'inherit',
              }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
            <SecondaryButton onClick={() => setReportModalOpen(false)} size="sm">
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" size="sm" style={{ backgroundColor: 'var(--color-danger)' }}>
              Submit Report
            </PrimaryButton>
          </div>
        </form>
      </Modal>

      {/* Block Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={blockDialogOpen}
        onClose={() => setBlockDialogOpen(false)}
        onConfirm={handleBlockConfirm}
        title="Block this Member?"
        description="You will no longer see each other's profiles or messages anywhere on Amoria. This action is private and irreversible."
        confirmText="Confirm Block"
        isDanger
      />

      {/* Mutual Match Celebration Modal */}
      {matchModalData && (
        <Modal
          isOpen={Boolean(matchModalData)}
          onClose={() => setMatchModalData(null)}
          title="It's a Mutual Match!"
          subtitle="Both of you have liked each other's profiles."
        >
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
            {/* Avatars Overlap */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '10px 0' }}>
              <div
                style={{
                  width: '72px',
                  height: '72px',
                  borderRadius: 'var(--radius-full)',
                  border: '3px solid #FFFFFF',
                  overflow: 'hidden',
                  boxShadow: 'var(--shadow-card)',
                  backgroundColor: 'var(--color-primary)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '700',
                }}
              >
                {user?.primaryPhotoUrl ? (
                  <img src={user.primaryPhotoUrl} alt="You" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  user?.firstName?.charAt(0) || 'You'
                )}
              </div>
              <div
                style={{
                  width: '72px',
                  height: '72px',
                  borderRadius: 'var(--radius-full)',
                  border: '3px solid #FFFFFF',
                  overflow: 'hidden',
                  marginLeft: '-16px',
                  boxShadow: 'var(--shadow-card)',
                  backgroundColor: 'var(--color-accent-gold)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '700',
                }}
              >
                {matchModalData.candidate?.primaryPhotoUrl ? (
                  <img
                    src={matchModalData.candidate.primaryPhotoUrl}
                    alt={matchModalData.candidate.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  matchModalData.candidate?.firstName?.charAt(0) || 'M'
                )}
              </div>
            </div>

            <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: '1.5' }}>
              You and <strong>{matchModalData.candidate.name || matchModalData.candidate.firstName}</strong> have connected! You can now begin a private, authenticated conversation.
            </p>

            <div style={{ display: 'flex', gap: '10px', width: '100%' }}>
              <SecondaryButton onClick={() => setMatchModalData(null)} fullWidth size="md">
                Keep Exploring
              </SecondaryButton>
              <PrimaryButton
                onClick={() => {
                  const matchId = matchModalData.match?.id || matchModalData.match?.matchId;
                  setMatchModalData(null);
                  if (matchId) {
                    navigate(`/messages/${matchId}`);
                  } else {
                    navigate('/messages');
                  }
                }}
                icon={MessageCircle}
                fullWidth
                size="md"
              >
                Open Chat
              </PrimaryButton>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default DiscoverPage;
