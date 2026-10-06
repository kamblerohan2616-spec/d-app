import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { datePlanApi } from '../api/datePlanApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  Calendar,
  MapPin,
  Clock,
  Coffee,
  Heart,
  CheckCircle2,
  XCircle,
  AlertCircle,
  MessageCircle,
  Sparkles,
  ChevronRight,
  Lock,
  CalendarHeart,
  Utensils,
  Footprints,
  Palette,
  Video,
  FileText
} from 'lucide-react';
import { PrimaryButton, SecondaryButton, GhostButton } from '../components/ui/Buttons';
import { StatusBadge, Badge } from '../components/ui/Badges';
import { Modal } from '../components/ui/Overlays';
import { EmptyState, SkeletonLoader } from '../components/ui/Feedback';
import { formatDate } from '../utils/formatters';

const DATE_TYPE_CONFIG = {
  COFFEE: { label: 'Coffee & Conversation', icon: Coffee, color: '#B8324F' },
  DINNER: { label: 'Romantic Dinner', icon: Utensils, color: '#C5A059' },
  WALK: { label: 'Walk & Talk', icon: Footprints, color: '#2D8A66' },
  ACTIVITY: { label: 'Cultural / Art Outing', icon: Palette, color: '#6A5ACD' },
  VIRTUAL: { label: 'Virtual Video Date', icon: Video, color: '#2B6CB0' },
  DEFAULT: { label: 'Curated Date', icon: CalendarHeart, color: '#B8324F' }
};

const STAGES = [
  { key: 'PROPOSED', label: 'Proposed' },
  { key: 'ACCEPTED', label: 'Accepted' },
  { key: 'SCHEDULED', label: 'Confirmed' },
  { key: 'COMPLETED', label: 'Completed' },
  { key: 'REFLECTION', label: 'Reflection' }
];

export const DatesPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();

  const [dates, setDates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ALL'); // ALL, UPCOMING, COMPLETED, PAST

  // Private Feedback Modal
  const [feedbackModal, setFeedbackModal] = useState(null);
  const [feedbackChoice, setFeedbackChoice] = useState('WOULD_MEET_AGAIN');
  const [privateNotes, setPrivateNotes] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  // Cancellation Modal
  const [cancelModal, setCancelModal] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [submittingCancel, setSubmittingCancel] = useState(false);

  useEffect(() => {
    fetchDates();
  }, []);

  const fetchDates = async () => {
    try {
      setLoading(true);
      const res = await datePlanApi.getMyDates();
      if (res && res.data) {
        setDates(Array.isArray(res.data) ? res.data : []);
      }
    } catch (err) {
      toast.error('Unable to load your courtship dates: ' + (err.message || 'Network error'));
    } finally {
      setLoading(false);
    }
  };

  const handleRespond = async (dateId, status) => {
    try {
      await datePlanApi.respondToDate(dateId, status);
      toast.success(status === 'ACCEPTED' ? 'Date invitation accepted!' : 'Date invitation declined');
      fetchDates();
    } catch (err) {
      toast.error(err.message || 'Failed to update invitation status');
    }
  };

  const handleComplete = async (dateId) => {
    try {
      await datePlanApi.completeDate(dateId);
      toast.success('Date marked as completed! Take a moment to record your confidential reflection.');
      fetchDates();
    } catch (err) {
      toast.error(err.message || 'Failed to mark date as complete');
    }
  };

  const handleCancelSubmit = async (e) => {
    e.preventDefault();
    if (!cancelModal) return;
    try {
      setSubmittingCancel(true);
      await datePlanApi.cancelDate(cancelModal.id, cancelReason);
      toast.info('Date plan cancelled');
      setCancelModal(null);
      setCancelReason('');
      fetchDates();
    } catch (err) {
      toast.error(err.message || 'Failed to cancel date');
    } finally {
      setSubmittingCancel(false);
    }
  };

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    if (!feedbackModal) return;
    try {
      setSubmittingFeedback(true);
      await datePlanApi.submitFeedback(feedbackModal.id, {
        rating: feedbackChoice,
        privateNotes: privateNotes.trim(),
        wouldMeetAgain: feedbackChoice === 'WOULD_MEET_AGAIN' || feedbackChoice === 'GOOD_CONNECTION'
      });
      toast.success('Your confidential reflection has been saved safely.');
      setFeedbackModal(null);
      setPrivateNotes('');
      fetchDates();
    } catch (err) {
      toast.error(err.message || 'Failed to submit reflection');
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const filteredDates = useMemo(() => {
    if (activeTab === 'ALL') return dates;
    if (activeTab === 'UPCOMING') {
      return dates.filter(d => ['PROPOSED', 'ACCEPTED', 'SCHEDULED'].includes(d.status));
    }
    if (activeTab === 'COMPLETED') {
      return dates.filter(d => d.status === 'COMPLETED');
    }
    if (activeTab === 'PAST') {
      return dates.filter(d => ['CANCELLED', 'DECLINED'].includes(d.status));
    }
    return dates;
  }, [dates, activeTab]);

  const getStageIndex = (status, hasFeedback) => {
    if (status === 'PROPOSED') return 0;
    if (status === 'ACCEPTED') return 1;
    if (status === 'SCHEDULED') return 2;
    if (status === 'COMPLETED') return hasFeedback ? 4 : 3;
    return -1;
  };

  return (
    <div style={{ maxWidth: '960px', width: '100%', margin: '0 auto', padding: '24px 16px 80px 16px' }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: '16px',
        marginBottom: '28px',
        paddingBottom: '20px',
        borderBottom: '1px solid var(--color-border)'
      }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--color-gold-text)', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px' }}>
            <CalendarHeart size={15} />
            <span>Intentional Courtship</span>
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', color: 'var(--color-text-primary)', fontFamily: 'var(--font-brand)', margin: 0 }}>
            Your Dates & Courtship Journey
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginTop: '6px', maxWidth: '640px', lineHeight: 1.5 }}>
            Moving from online connection to thoughtful, memorable real-life courtship. Keep track of invitations, confirmed plans, and private post-date reflections.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <SecondaryButton onClick={() => navigate('/matches')} icon={MessageCircle}>
            View Matches
          </SecondaryButton>
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        overflowX: 'auto',
        paddingBottom: '12px',
        marginBottom: '24px',
        scrollbarWidth: 'none'
      }}>
        {[
          { key: 'ALL', label: 'All Dates (' + dates.length + ')' },
          { key: 'UPCOMING', label: 'Active & Upcoming (' + dates.filter(d => ['PROPOSED', 'ACCEPTED', 'SCHEDULED'].includes(d.status)).length + ')' },
          { key: 'COMPLETED', label: 'Completed (' + dates.filter(d => d.status === 'COMPLETED').length + ')' },
          { key: 'PAST', label: 'Archived (' + dates.filter(d => ['CANCELLED', 'DECLINED'].includes(d.status)).length + ')' },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              padding: '8px 18px',
              borderRadius: 'var(--radius-full)',
              fontSize: '13px',
              fontWeight: activeTab === tab.key ? '600' : '500',
              border: 'none',
              backgroundColor: activeTab === tab.key ? 'var(--color-primary)' : 'var(--color-surface)',
              color: activeTab === tab.key ? '#FFFFFF' : 'var(--color-text-secondary)',
              boxShadow: activeTab === tab.key ? 'var(--shadow-card)' : 'inset 0 0 0 1px var(--color-border)',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'all var(--transition-fast)'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <SkeletonLoader count={3} type="card" />
        </div>
      ) : filteredDates.length === 0 ? (
        <EmptyState
          icon={CalendarHeart}
          title={activeTab === 'ALL' ? 'No courtship dates scheduled yet' : 'No dates in this category'}
          description={
            activeTab === 'ALL'
              ? 'When you and a mutual match feel aligned, use the "Propose a Date" action inside your chat to coordinate a thoughtful meet-up.'
              : 'You have no dates under this filter right now.'
          }
          actionLabel="Explore Your Matches"
          onAction={() => navigate('/matches')}
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {filteredDates.map((dateItem) => {
            const isProposer = user && (user.id === dateItem.proposerId || user.userId === dateItem.proposerId);
            const otherUser = isProposer ? dateItem.recipient : dateItem.proposer;
            const otherName = otherUser ? (otherUser.firstName || otherUser.fullName || 'Your Connection') : 'Your Connection';
            const otherPhoto = otherUser?.primaryPhotoUrl || otherUser?.photoUrl;
            const typeConfig = DATE_TYPE_CONFIG[dateItem.dateType] || DATE_TYPE_CONFIG.DEFAULT;
            const TypeIcon = typeConfig.icon;
            const stageIdx = getStageIndex(dateItem.status, Boolean(dateItem.hasFeedback || dateItem.feedbackSubmitted));
            const isPast = ['CANCELLED', 'DECLINED'].includes(dateItem.status);

            return (
              <div
                key={dateItem.id}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-xl)',
                  border: '1px solid var(--color-border)',
                  boxShadow: 'var(--shadow-card)',
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '20px',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                {/* Top Banner / Type Badge */}
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: 'var(--radius-lg)',
                      backgroundColor: 'var(--color-primary-soft)',
                      color: 'var(--color-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}>
                      <TypeIcon size={22} />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '16px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
                          {typeConfig.label}
                        </span>
                        <StatusBadge status={dateItem.status} />
                      </div>
                      <span style={{ fontSize: '12px', color: 'var(--color-text-tertiary)' }}>
                        {isProposer ? 'Proposed by you' : `Proposed by ${otherName}`}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {dateItem.status === 'COMPLETED' && (
                      <Badge variant={dateItem.hasFeedback ? 'gold' : 'neutral'} icon={dateItem.hasFeedback ? Lock : Sparkles}>
                        {dateItem.hasFeedback ? 'Private Reflection Saved' : 'Reflection Pending'}
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Visual Courtship Journey Progress (if active or completed) */}
                {!isPast && (
                  <div style={{
                    padding: '14px 18px',
                    borderRadius: 'var(--radius-lg)',
                    backgroundColor: 'var(--color-surface-subtle)',
                    border: '1px solid var(--color-border)'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative' }}>
                      {/* Connecting Line */}
                      <div style={{
                        position: 'absolute',
                        top: '12px',
                        left: '20px',
                        right: '20px',
                        height: '2px',
                        backgroundColor: 'var(--color-border)',
                        zIndex: 0
                      }} />
                      {/* Active Progress Line */}
                      <div style={{
                        position: 'absolute',
                        top: '12px',
                        left: '20px',
                        width: `${(Math.max(0, stageIdx) / 4) * 100}%`,
                        maxWidth: 'calc(100% - 40px)',
                        height: '2px',
                        backgroundColor: 'var(--color-primary)',
                        transition: 'width 0.4s ease',
                        zIndex: 1
                      }} />

                      {STAGES.map((stg, idx) => {
                        const isDone = stageIdx >= idx;
                        const isCurrent = stageIdx === idx;
                        return (
                          <div
                            key={stg.key}
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              position: 'relative',
                              zIndex: 2
                            }}
                          >
                            <div style={{
                              width: '24px',
                              height: '24px',
                              borderRadius: 'var(--radius-full)',
                              backgroundColor: isDone ? 'var(--color-primary)' : '#FFFFFF',
                              color: isDone ? '#FFFFFF' : 'var(--color-text-tertiary)',
                              border: `2px solid ${isDone ? 'var(--color-primary)' : 'var(--color-border)'}`,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '11px',
                              fontWeight: '700',
                              boxShadow: isCurrent ? '0 0 0 3px rgba(184, 50, 79, 0.2)' : 'none'
                            }}>
                              {isDone ? <CheckCircle2 size={14} /> : idx + 1}
                            </div>
                            <span style={{
                              fontSize: '11px',
                              marginTop: '6px',
                              fontWeight: isCurrent ? '700' : '500',
                              color: isCurrent ? 'var(--color-primary)' : isDone ? 'var(--color-text-primary)' : 'var(--color-text-tertiary)'
                            }}>
                              {stg.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Details Section */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                  gap: '16px',
                  padding: '16px',
                  borderRadius: 'var(--radius-lg)',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid var(--color-border)'
                }}>
                  {/* Partner snippet */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{
                      width: '56px',
                      height: '56px',
                      borderRadius: 'var(--radius-full)',
                      overflow: 'hidden',
                      backgroundColor: 'var(--color-primary-soft)',
                      flexShrink: 0,
                      border: '2px solid var(--color-border)'
                    }}>
                      {otherPhoto ? (
                        <img src={otherPhoto} alt={otherName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)', fontWeight: '700' }}>
                          {otherName.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div>
                      <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-text-tertiary)', fontWeight: '600' }}>
                        With
                      </span>
                      <div style={{ fontSize: '16px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
                        {otherName}
                      </div>
                      {otherUser?.age && (
                        <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                          {otherUser.age} • {otherUser.location || 'Curated Match'}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Date & Time */}
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                    <Calendar size={18} style={{ color: 'var(--color-primary)', marginTop: '2px', flexShrink: 0 }} />
                    <div>
                      <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-text-tertiary)', fontWeight: '600' }}>
                        Proposed Date & Time
                      </span>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
                        {dateItem.proposedDate ? formatDate(dateItem.proposedDate) : 'Flexible timing'}
                      </div>
                      {dateItem.proposedTime && (
                        <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                          <Clock size={12} />
                          <span>{dateItem.proposedTime}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Location */}
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                    <MapPin size={18} style={{ color: 'var(--color-primary)', marginTop: '2px', flexShrink: 0 }} />
                    <div>
                      <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-text-tertiary)', fontWeight: '600' }}>
                        Venue / Location
                      </span>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
                        {dateItem.locationName || 'To be decided together'}
                      </div>
                      {dateItem.locationAddress && (
                        <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                          {dateItem.locationAddress}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Notes if any */}
                {dateItem.notes && (
                  <div style={{
                    fontSize: '13px',
                    color: 'var(--color-text-secondary)',
                    backgroundColor: 'var(--color-surface-subtle)',
                    padding: '12px 16px',
                    borderRadius: 'var(--radius-md)',
                    borderLeft: '3px solid var(--color-primary)',
                    fontStyle: 'italic',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '8px'
                  }}>
                    <FileText size={16} style={{ color: 'var(--color-primary)', flexShrink: 0, marginTop: '2px' }} />
                    <span>"{dateItem.notes}"</span>
                  </div>
                )}

                {/* Action Tray */}
                <div style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  paddingTop: '12px',
                  borderTop: '1px solid var(--color-border)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {otherUser?.id && (
                      <SecondaryButton
                        size="sm"
                        icon={MessageCircle}
                        onClick={() => navigate(`/chat?with=${otherUser.id}`)}
                      >
                        Open Chat
                      </SecondaryButton>
                    )}
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px' }}>
                    {/* Proposer waiting for response */}
                    {isProposer && dateItem.status === 'PROPOSED' && (
                      <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)', fontStyle: 'italic' }}>
                        Waiting for {otherName}'s response...
                      </span>
                    )}

                    {/* Recipient receiving proposal */}
                    {!isProposer && dateItem.status === 'PROPOSED' && (
                      <>
                        <SecondaryButton
                          size="sm"
                          icon={XCircle}
                          onClick={() => handleRespond(dateItem.id, 'DECLINED')}
                        >
                          Decline
                        </SecondaryButton>
                        <PrimaryButton
                          size="sm"
                          icon={CheckCircle2}
                          onClick={() => handleRespond(dateItem.id, 'ACCEPTED')}
                        >
                          Accept Date
                        </PrimaryButton>
                      </>
                    )}

                    {/* Accepted / Scheduled states */}
                    {['ACCEPTED', 'SCHEDULED'].includes(dateItem.status) && (
                      <>
                        <GhostButton
                          size="sm"
                          onClick={() => setCancelModal(dateItem)}
                          style={{ color: 'var(--color-danger)' }}
                        >
                          Cancel Date
                        </GhostButton>
                        <PrimaryButton
                          size="sm"
                          icon={CheckCircle2}
                          onClick={() => handleComplete(dateItem.id)}
                        >
                          Mark as Completed
                        </PrimaryButton>
                      </>
                    )}

                    {/* Completed state: Reflection action */}
                    {dateItem.status === 'COMPLETED' && (
                      <PrimaryButton
                        size="sm"
                        variant={dateItem.hasFeedback ? 'secondary' : 'primary'}
                        icon={dateItem.hasFeedback ? Lock : Sparkles}
                        onClick={() => {
                          setFeedbackModal(dateItem);
                          setPrivateNotes(dateItem.privateNotes || '');
                          if (dateItem.rating) setFeedbackChoice(dateItem.rating);
                        }}
                      >
                        {dateItem.hasFeedback ? 'View Confidential Reflection' : 'Add Private Reflection'}
                      </PrimaryButton>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Private Reflection Modal */}
      {feedbackModal && (
        <Modal
          isOpen={true}
          onClose={() => setFeedbackModal(null)}
          title="Private Post-Date Reflection"
          size="md"
        >
          <div style={{ padding: '4px' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '12px 14px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--color-primary-soft)',
              color: 'var(--color-primary)',
              fontSize: '13px',
              marginBottom: '18px',
              lineHeight: 1.5
            }}>
              <Lock size={18} style={{ flexShrink: 0 }} />
              <span>
                <strong>100% Confidential.</strong> Your match will never be notified or shown this reflection. It helps Amoria calibrate your compatibility recommendations.
              </span>
            </div>

            <form onSubmit={handleSubmitFeedback}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: 'var(--color-text-primary)', marginBottom: '10px' }}>
                How did you feel about your time together?
              </label>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '18px' }}>
                {[
                  {
                    id: 'WOULD_MEET_AGAIN',
                    title: '✨ Wonderful connection',
                    desc: 'Great emotional & values alignment — would love to meet again'
                  },
                  {
                    id: 'GOOD_CONNECTION',
                    title: '☕ Pleasant conversation',
                    desc: 'Enjoyed each other’s company — still exploring potential'
                  },
                  {
                    id: 'NOT_A_MATCH',
                    title: '🕊️ Cordial, but not a romantic fit',
                    desc: 'Polite interaction, though long-term romantic chemistry was missing'
                  },
                  {
                    id: 'SAFETY_CONCERN',
                    title: '⚠️ Safety or behavioral concern',
                    desc: 'Boundary violation, misleading profile, or uncomfortable behavior'
                  }
                ].map(opt => (
                  <div
                    key={opt.id}
                    onClick={() => setFeedbackChoice(opt.id)}
                    style={{
                      padding: '12px 14px',
                      borderRadius: 'var(--radius-lg)',
                      border: `1.5px solid ${feedbackChoice === opt.id ? 'var(--color-primary)' : 'var(--color-border)'}`,
                      backgroundColor: feedbackChoice === opt.id ? 'var(--color-primary-soft)' : '#FFFFFF',
                      cursor: 'pointer',
                      transition: 'all var(--transition-fast)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '14px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
                        {opt.title}
                      </span>
                      <input
                        type="radio"
                        name="feedbackRating"
                        checked={feedbackChoice === opt.id}
                        onChange={() => setFeedbackChoice(opt.id)}
                        style={{ accentColor: 'var(--color-primary)' }}
                      />
                    </div>
                    <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '4px', margin: 0 }}>
                      {opt.desc}
                    </p>
                  </div>
                ))}
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: 'var(--color-text-primary)', marginBottom: '6px' }}>
                  Personal Private Journal Notes (Optional)
                </label>
                <textarea
                  rows={3}
                  value={privateNotes}
                  onChange={(e) => setPrivateNotes(e.target.value)}
                  placeholder="Record what you learned about their values, communication style, or things you liked..."
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                    fontSize: '13px',
                    fontFamily: 'inherit',
                    resize: 'vertical',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <SecondaryButton type="button" onClick={() => setFeedbackModal(null)}>
                  Cancel
                </SecondaryButton>
                <PrimaryButton type="submit" disabled={submittingFeedback}>
                  {submittingFeedback ? 'Saving...' : 'Save Private Reflection'}
                </PrimaryButton>
              </div>
            </form>
          </div>
        </Modal>
      )}

      {/* Cancel Date Modal */}
      {cancelModal && (
        <Modal
          isOpen={true}
          onClose={() => setCancelModal(null)}
          title="Cancel Date Plan"
          size="sm"
        >
          <div style={{ padding: '4px' }}>
            <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginBottom: '16px' }}>
              Are you sure you want to cancel this scheduled date? A polite notification will be shared with your match.
            </p>
            <form onSubmit={handleCancelSubmit}>
              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                  Reason for Cancellation (Optional)
                </label>
                <textarea
                  rows={2}
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="e.g., Unforeseen schedule conflict..."
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                    fontSize: '13px',
                    fontFamily: 'inherit',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <SecondaryButton type="button" onClick={() => setCancelModal(null)}>
                  Keep Date
                </SecondaryButton>
                <PrimaryButton
                  type="submit"
                  disabled={submittingCancel}
                  style={{ backgroundColor: 'var(--color-danger)' }}
                >
                  {submittingCancel ? 'Cancelling...' : 'Confirm Cancellation'}
                </PrimaryButton>
              </div>
            </form>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default DatesPage;
