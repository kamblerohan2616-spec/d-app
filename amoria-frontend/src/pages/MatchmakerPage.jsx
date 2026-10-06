import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  UserCheck,
  Heart,
  MessageSquare,
  Shield,
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  ArrowRight,
  Send,
  HelpCircle,
  MapPin,
  Briefcase,
  GraduationCap
} from 'lucide-react';
import matchmakerApi from '../api/matchmakerApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useTranslation } from '../i18n/LanguageContext';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';
import { VerificationBadge, Badge } from '../components/ui/Badges';
import { SkeletonLoader, EmptyState } from '../components/ui/Feedback';
import { Modal } from '../components/ui/Overlays';

export const MatchmakerPage = () => {
  const { user } = useAuth();
  const toast = useToast();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [myRequest, setMyRequest] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [requestForm, setRequestForm] = useState({
    preferencesSummary: '',
    notes: '',
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [reqRes, recRes] = await Promise.allSettled([
        matchmakerApi.getMyRequest(),
        matchmakerApi.getMyRecommendations(),
      ]);

      if (reqRes.status === 'fulfilled' && reqRes.value?.success) {
        setMyRequest(reqRes.value.data || null);
      }
      if (recRes.status === 'fulfilled' && recRes.value?.success) {
        setRecommendations(recRes.value.data || []);
      }
    } catch {
      toast.error('Unable to retrieve matchmaker details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateRequest = async (e) => {
    e.preventDefault();
    if (!requestForm.preferencesSummary.trim()) {
      toast.warning('Please outline your relationship goals and preferences.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await matchmakerApi.requestAssistance(requestForm);
      if (res.success) {
        toast.success('Your matchmaker consultation request has been received.');
        setRequestModalOpen(false);
        fetchData();
      } else {
        toast.error(res.message || 'Failed to submit matchmaker request.');
      }
    } catch {
      toast.error('Network error submitting request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRespond = async (recId, action) => {
    try {
      const res = await matchmakerApi.respondToRecommendation(recId, action);
      if (res.success) {
        toast.success(action === 'ACCEPT' ? 'Introduction accepted!' : 'Introduction declined.');
        setRecommendations((prev) =>
          prev.map((r) => (r.id === recId ? { ...r, status: action === 'ACCEPT' ? 'ACCEPTED' : 'DECLINED' } : r))
        );
      } else {
        toast.error(res.message || 'Failed to record response.');
      }
    } catch {
      toast.error('Network error updating response.');
    }
  };

  if (loading) {
    return (
      <div style={{ maxWidth: '900px', width: '100%', margin: '0 auto', padding: '24px 16px' }}>
        <SkeletonLoader count={2} type="card" />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '920px', width: '100%', margin: '0 auto', padding: '16px 16px 48px 16px' }}>
      {/* Page Header */}
      <div style={{ marginBottom: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--color-accent-gold-soft)',
              color: 'var(--color-accent-gold-text)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Sparkles size={20} />
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--color-text-primary)' }}>
            {t('matchmaker.title', 'Bespoke Matchmaker Service')}
          </h1>
        </div>
        <p style={{ fontSize: '13.5px', color: 'var(--color-text-secondary)', maxWidth: '680px', lineHeight: '1.5' }}>
          {t('matchmaker.subtitle', 'Dedicated senior matchmakers review your values, personal journey, and family dynamics to personally hand-select high-alignment introductions.')}
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
        {/* Status / Request Banner Card */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-card)',
            padding: '24px',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <span style={{ fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-accent-gold-text)' }}>
                  Consultation Status
                </span>
                {myRequest ? (
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: '700',
                      padding: '2px 8px',
                      borderRadius: 'var(--radius-full)',
                      backgroundColor: myRequest.status === 'ASSIGNED' ? 'var(--color-success-soft)' : 'var(--color-warning-soft)',
                      color: myRequest.status === 'ASSIGNED' ? 'var(--color-success)' : 'var(--color-warning)',
                    }}
                  >
                    {myRequest.status}
                  </span>
                ) : (
                  <span style={{ fontSize: '11px', fontWeight: '600', padding: '2px 8px', borderRadius: 'var(--radius-full)', backgroundColor: 'var(--color-surface-subtle)', color: 'var(--color-text-tertiary)' }}>
                    NOT REQUESTED
                  </span>
                )}
              </div>

              {myRequest ? (
                <>
                  <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--color-text-primary)', marginBottom: '6px' }}>
                    {myRequest.matchmakerName ? `Assigned Matchmaker: ${myRequest.matchmakerName}` : 'Under Triage with Senior Matchmaking Team'}
                  </h3>
                  <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', maxWidth: '580px', lineHeight: '1.5' }}>
                    {myRequest.preferencesSummary || 'Our team is reviewing your profile and preferences to prepare hand-selected recommendations.'}
                  </p>
                </>
              ) : (
                <>
                  <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--color-text-primary)', marginBottom: '6px' }}>
                    Request Dedicated Matchmaker Guidance
                  </h3>
                  <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', maxWidth: '580px', lineHeight: '1.5' }}>
                    Receive bespoke matchmaking assistance. A dedicated matchmaker will personally review your preferences and facilitate thoughtful introductions.
                  </p>
                </>
              )}
            </div>

            <div>
              {!myRequest && (
                <PrimaryButton onClick={() => setRequestModalOpen(true)}>
                  <Sparkles size={16} />
                  <span>Request Assistance</span>
                </PrimaryButton>
              )}
            </div>
          </div>
        </div>

        {/* Curated Recommendations Section */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div>
              <h2 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
                {t('matchmaker.recommendationsTitle', 'Curated Matchmaker Introductions')}
              </h2>
              <p style={{ fontSize: '12.5px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                Hand-selected profiles vetted for core values, life stage, and mutual intentionality.
              </p>
            </div>
            <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--color-text-tertiary)' }}>
              {recommendations.length} Active
            </span>
          </div>

          {recommendations.length === 0 ? (
            <EmptyState
              icon={Sparkles}
              title="No Matchmaker Introductions Yet"
              description={myRequest ? 'Your dedicated matchmaker is actively evaluating prospective candidates for you.' : 'Request matchmaker assistance above to receive bespoke introductions.'}
              actionLabel={!myRequest ? 'Request Assistance' : undefined}
              onAction={!myRequest ? () => setRequestModalOpen(true) : undefined}
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {recommendations.map((rec) => {
                const isAccepted = rec.status === 'ACCEPTED';
                const isDeclined = rec.status === 'DECLINED';
                const isPending = rec.status === 'PENDING' || rec.status === 'RECOMMENDED';

                return (
                  <div
                    key={rec.id}
                    style={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: 'var(--radius-xl)',
                      border: '1px solid var(--color-border)',
                      boxShadow: 'var(--shadow-card)',
                      overflow: 'hidden',
                      padding: '24px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '18px',
                    }}
                  >
                    <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                      {/* Photo / Avatar */}
                      <div
                        style={{
                          width: '100px',
                          height: '100px',
                          borderRadius: 'var(--radius-lg)',
                          overflow: 'hidden',
                          backgroundColor: 'var(--color-surface-subtle)',
                          flexShrink: 0,
                        }}
                      >
                        {rec.candidatePhotoUrl ? (
                          <img
                            src={rec.candidatePhotoUrl}
                            alt={rec.candidateName}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        ) : (
                          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)', fontWeight: '700', fontSize: '24px' }}>
                            {rec.candidateName?.charAt(0) || 'M'}
                          </div>
                        )}
                      </div>

                      {/* Candidate Details */}
                      <div style={{ flex: 1, minWidth: '220px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
                          <h3
                            onClick={() => navigate(`/profile/${rec.candidateId}`)}
                            style={{ fontSize: '18px', fontWeight: '800', color: 'var(--color-text-primary)', cursor: 'pointer' }}
                          >
                            {rec.candidateName}{rec.candidateAge ? `, ${rec.candidateAge}` : ''}
                          </h3>

                          {rec.compatibilityScore !== null && rec.compatibilityScore !== undefined ? (
                            <span style={{ fontSize: '12px', fontWeight: '700', padding: '3px 10px', borderRadius: 'var(--radius-full)', backgroundColor: 'var(--color-accent-gold-soft)', color: 'var(--color-accent-gold-text)' }}>
                              {rec.compatibilityScore}% Compatibility
                            </span>
                          ) : (
                            <span style={{ fontSize: '12px', fontWeight: '600', padding: '3px 10px', borderRadius: 'var(--radius-full)', backgroundColor: 'var(--color-bg-alt)', color: 'var(--color-text-tertiary)', border: '1px solid var(--color-border-subtle)' }}>
                              Compatibility score unavailable
                            </span>
                          )}
                        </div>

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '6px', color: 'var(--color-text-secondary)', fontSize: '12.5px' }}>
                          {rec.candidateOccupation && (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                              <Briefcase size={13} color="var(--color-text-tertiary)" />
                              {rec.candidateOccupation}
                            </span>
                          )}
                          {rec.candidateCity && (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                              <MapPin size={13} color="var(--color-text-tertiary)" />
                              {rec.candidateCity}
                            </span>
                          )}
                        </div>

                        {/* Matchmaker Reason */}
                        {rec.reason && (
                          <div style={{ marginTop: '12px', padding: '10px 14px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-canvas)', border: '1px solid var(--color-border)', fontSize: '12.5px', color: 'var(--color-text-primary)', lineHeight: '1.45' }}>
                            <strong style={{ color: 'var(--color-accent-gold-text)' }}>Matchmaker's Rationale: </strong>
                            {rec.reason}
                          </div>
                        )}

                        {/* Public Matchmaker Note */}
                        {rec.matchmakerNote && (
                          <p style={{ marginTop: '8px', fontSize: '12px', color: 'var(--color-text-secondary)', fontStyle: 'italic' }}>
                            "{rec.matchmakerNote}"
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Actions & Status */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--color-border)', paddingTop: '14px', flexWrap: 'wrap', gap: '12px' }}>
                      <SecondaryButton size="sm" onClick={() => navigate(`/profile/${rec.candidateId}`)}>
                        <span>View Full Profile</span>
                        <ArrowRight size={14} />
                      </SecondaryButton>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {isAccepted && (
                          <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--color-success)', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                            <CheckCircle size={15} />
                            <span>Introduction Accepted</span>
                          </span>
                        )}

                        {isDeclined && (
                          <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--color-text-tertiary)', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                            <XCircle size={15} />
                            <span>Introduction Passed</span>
                          </span>
                        )}

                        {isPending && (
                          <>
                            <SecondaryButton size="sm" onClick={() => handleRespond(rec.id, 'DECLINE')}>
                              <XCircle size={14} />
                              <span>Decline</span>
                            </SecondaryButton>
                            <PrimaryButton size="sm" onClick={() => handleRespond(rec.id, 'ACCEPT')}>
                              <Heart size={14} />
                              <span>Accept Introduction</span>
                            </PrimaryButton>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Request Modal */}
      {requestModalOpen && (
        <Modal
          isOpen={requestModalOpen}
          onClose={() => setRequestModalOpen(false)}
          title="Request Matchmaker Assistance"
          size="md"
        >
          <form onSubmit={handleCreateRequest} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: '1.45' }}>
              Share your relationship intentions, timeline, and essential qualities you are seeking in a lifelong partner.
            </p>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                Your Partner Preferences & Alignment Goals *
              </label>
              <textarea
                rows={4}
                required
                value={requestForm.preferencesSummary}
                onChange={(e) => setRequestForm({ ...requestForm, preferencesSummary: e.target.value })}
                placeholder="e.g. Seeking someone emotionally mature and family-oriented in Mumbai who values work-life balance..."
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)',
                  fontFamily: 'inherit',
                  fontSize: '13.5px',
                  resize: 'vertical',
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                Additional Notes / Second-Chance Considerations (Optional)
              </label>
              <textarea
                rows={2}
                value={requestForm.notes}
                onChange={(e) => setRequestForm({ ...requestForm, notes: e.target.value })}
                placeholder="e.g. Open to remarriage, co-parenting considerations, relocation openness..."
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)',
                  fontFamily: 'inherit',
                  fontSize: '13.5px',
                  resize: 'vertical',
                }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
              <SecondaryButton type="button" onClick={() => setRequestModalOpen(false)}>
                Cancel
              </SecondaryButton>
              <PrimaryButton type="submit" disabled={submitting}>
                <Send size={15} />
                <span>{submitting ? 'Submitting...' : 'Submit Request'}</span>
              </PrimaryButton>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default MatchmakerPage;
