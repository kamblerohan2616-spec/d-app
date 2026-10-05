import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { datePlanApi } from '../api/datePlanApi';
import { useToast } from '../context/ToastContext';
import { Calendar, MapPin, Clock, Coffee, Heart, CheckCircle2, XCircle, AlertCircle, MessageCircle } from 'lucide-react';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';
import { formatDate } from '../utils/formatters';

export const DatesPage = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [dates, setDates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedbackModal, setFeedbackModal] = useState(null); // datePlan object
  const [feedbackChoice, setFeedbackChoice] = useState('WOULD_MEET_AGAIN');
  const [privateNotes, setPrivateNotes] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  useEffect(() => {
    fetchDates();
  }, []);

  const fetchDates = async () => {
    try {
      setLoading(true);
      const res = await datePlanApi.getMyDates();
      if (res && res.data) {
        setDates(res.data);
      }
    } catch (err) {
      toast.error('Failed to load scheduled dates: ' + (err.message || 'Server error'));
    } finally {
      setLoading(false);
    }
  };

  const handleRespond = async (dateId, status) => {
    try {
      await datePlanApi.respondToDate(dateId, status);
      toast.success(`Date ${status.toLowerCase()}`);
      fetchDates();
    } catch (err) {
      toast.error('Could not update date: ' + (err.message || 'Error'));
    }
  };

  const handleCancel = async (dateId) => {
    if (!window.confirm('Are you sure you want to cancel this scheduled date?')) return;
    try {
      await datePlanApi.cancelDate(dateId);
      toast.info('Date cancelled');
      fetchDates();
    } catch (err) {
      toast.error('Could not cancel date: ' + (err.message || 'Error'));
    }
  };

  const handleComplete = async (dateId) => {
    try {
      await datePlanApi.completeDate(dateId);
      toast.success('Date marked as completed! You can now share private feedback.');
      fetchDates();
    } catch (err) {
      toast.error('Could not complete date: ' + (err.message || 'Error'));
    }
  };

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    if (!feedbackModal) return;
    try {
      setSubmittingFeedback(true);
      await datePlanApi.submitFeedback(feedbackModal.id, feedbackChoice, privateNotes);
      toast.success('Private feedback recorded. This is kept completely confidential.');
      setFeedbackModal(null);
      setPrivateNotes('');
      fetchDates();
    } catch (err) {
      toast.error('Could not save feedback: ' + (err.message || 'Error'));
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'ACCEPTED':
        return <span style={{ backgroundColor: '#E8F5E9', color: '#2E7D32', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: '600' }}>Confirmed</span>;
      case 'PENDING':
        return <span style={{ backgroundColor: '#FFF3E0', color: '#E65100', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: '600' }}>Awaiting Response</span>;
      case 'DECLINED':
        return <span style={{ backgroundColor: '#FFEBEE', color: '#C62828', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: '600' }}>Declined</span>;
      case 'CANCELLED':
        return <span style={{ backgroundColor: '#ECEFF1', color: '#546E7A', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: '600' }}>Cancelled</span>;
      case 'COMPLETED':
        return <span style={{ backgroundColor: '#F3E5F5', color: '#7B1FA2', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: '600' }}>Completed</span>;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '40px 16px', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
        Loading your dating journey...
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '850px', margin: '0 auto', padding: '24px 16px' }}>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--color-text-primary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Calendar size={26} color="var(--color-primary)" />
          First Date Journey & Scheduling
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
          Move from meaningful connection to real-world dates. Coordinate first dates, confirm details, and leave private post-date feedback.
        </p>
      </div>

      {dates.length === 0 ? (
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--color-border)',
          padding: '48px 24px',
          textAlign: 'center',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <Coffee size={48} color="var(--color-border)" style={{ margin: '0 auto 16px' }} />
          <h3 style={{ fontSize: '18px', fontWeight: '600', color: 'var(--color-text-primary)', marginBottom: '8px' }}>
            No Dates Scheduled Yet
          </h3>
          <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', maxWidth: '420px', margin: '0 auto 24px' }}>
            When you're chatting with a mutual match, open the chat options and propose a first date to transition from messaging into real life.
          </p>
          <SecondaryButton onClick={() => navigate('/matches')}>
            View Matches
          </SecondaryButton>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {dates.map((dateItem) => (
            <div
              key={dateItem.id}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--color-border)',
                padding: '20px',
                boxShadow: 'var(--shadow-sm)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--color-primary-soft)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--color-primary)'
                  }}>
                    <Coffee size={20} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '16px', fontWeight: '600', color: 'var(--color-text-primary)' }}>
                      {dateItem.dateType} Date
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                      <Calendar size={13} />
                      <span>{formatDate(dateItem.proposedDate)}</span>
                      {dateItem.proposedTime && (
                        <>
                          <Clock size={13} style={{ marginLeft: '6px' }} />
                          <span>{dateItem.proposedTime}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  {getStatusBadge(dateItem.status)}
                </div>
              </div>

              {dateItem.location && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', color: 'var(--color-text-primary)', marginBottom: '8px' }}>
                  <MapPin size={15} color="var(--color-primary)" />
                  <span>{dateItem.location}</span>
                </div>
              )}

              {dateItem.notes && (
                <div style={{
                  fontSize: '13px',
                  color: 'var(--color-text-secondary)',
                  backgroundColor: 'var(--color-surface-subtle)',
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '14px'
                }}>
                  "{dateItem.notes}"
                </div>
              )}

              {/* Action Buttons */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center', paddingTop: '12px', borderTop: '1px solid var(--color-border)' }}>
                {dateItem.status === 'PENDING' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleRespond(dateItem.id, 'ACCEPTED')}
                      style={{ padding: '6px 14px', backgroundColor: 'var(--color-primary)', color: '#FFFFFF', border: 'none', borderRadius: 'var(--radius-md)', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}
                    >
                      Accept Date
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRespond(dateItem.id, 'DECLINED')}
                      style={{ padding: '6px 14px', backgroundColor: 'transparent', color: 'var(--color-text-secondary)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', fontSize: '13px', cursor: 'pointer' }}
                    >
                      Decline
                    </button>
                  </>
                )}

                {dateItem.status === 'ACCEPTED' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleComplete(dateItem.id)}
                      style={{ padding: '6px 14px', backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary)', border: 'none', borderRadius: 'var(--radius-md)', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}
                    >
                      Mark as Completed
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCancel(dateItem.id)}
                      style={{ padding: '6px 14px', backgroundColor: 'transparent', color: 'var(--color-danger, #E53935)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', fontSize: '13px', cursor: 'pointer' }}
                    >
                      Cancel Date
                    </button>
                  </>
                )}

                {(dateItem.status === 'COMPLETED' || dateItem.status === 'ACCEPTED') && (
                  <button
                    type="button"
                    onClick={() => {
                      setFeedbackModal(dateItem);
                      setFeedbackChoice(dateItem.myFeedback || 'WOULD_MEET_AGAIN');
                      setPrivateNotes(dateItem.myPrivateNotes || '');
                    }}
                    style={{ padding: '6px 14px', backgroundColor: '#FFFFFF', color: 'var(--color-primary)', border: '1px solid var(--color-primary)', borderRadius: 'var(--radius-md)', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}
                  >
                    {dateItem.hasFeedback ? 'Update Private Feedback' : 'Add Post-Date Feedback'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => navigate(`/messages/${dateItem.matchId}`)}
                  style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none', color: 'var(--color-text-secondary)', fontSize: '13px', cursor: 'pointer' }}
                >
                  <MessageCircle size={15} /> Open Chat
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Private Feedback Modal */}
      {feedbackModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '16px'
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-lg)',
            maxWidth: '480px',
            width: '100%',
            padding: '24px',
            boxShadow: 'var(--shadow-lg)'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '8px' }}>
              Private Post-Date Reflection
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginBottom: '16px' }}>
              This feedback is 100% confidential. Your match will never see your ratings or private reflection.
            </p>

            <form onSubmit={handleSubmitFeedback}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
                {[
                  { id: 'WOULD_MEET_AGAIN', label: 'Would meet again (Great connection)' },
                  { id: 'GOOD_CONNECTION', label: 'Good conversation (Still deciding)' },
                  { id: 'NOT_A_MATCH', label: 'Polite date, but not a romantic match' },
                  { id: 'SAFETY_CONCERN', label: 'Safety or behavioral concern' },
                ].map((opt) => (
                  <label key={opt.id} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-md)',
                    border: `1.5px solid ${feedbackChoice === opt.id ? 'var(--color-primary)' : 'var(--color-border)'}`,
                    cursor: 'pointer',
                    fontSize: '13px'
                  }}>
                    <input
                      type="radio"
                      name="feedback"
                      value={opt.id}
                      checked={feedbackChoice === opt.id}
                      onChange={() => setFeedbackChoice(opt.id)}
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Private Personal Notes</label>
                <textarea
                  rows={3}
                  value={privateNotes}
                  onChange={(e) => setPrivateNotes(e.target.value)}
                  placeholder="Record personal notes about your thoughts or conversation topics..."
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '13px', resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <SecondaryButton type="button" onClick={() => setFeedbackModal(null)}>
                  Cancel
                </SecondaryButton>
                <PrimaryButton type="submit" disabled={submittingFeedback}>
                  {submittingFeedback ? 'Saving...' : 'Submit Reflection'}
                </PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DatesPage;