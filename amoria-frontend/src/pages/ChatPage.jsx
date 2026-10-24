import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Send,
  Loader2,
  Calendar,
  Sparkles,
  MapPin,
  Clock,
  Coffee,
  Check,
  CheckCheck,
  Shield,
  Heart,
  AlertCircle,
  MoreVertical,
  Phone,
  Video,
  Smile,
} from 'lucide-react';
import chatApi from '../api/chatApi';
import matchApi from '../api/matchApi';
import datePlanApi from '../api/datePlanApi';
import wsService from '../api/websocket';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useTranslation } from '../i18n/LanguageContext';
import { useCall } from '../calling/CallContext';
import { CallHistoryItem } from '../calling/CallHistoryItem';
import { VerificationBadge, CompatibilityBadge } from '../components/ui/Badges';
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons';
import { Modal } from '../components/ui/Overlays';
import { SkeletonLoader, ErrorState } from '../components/ui/Feedback';
import { ReactionPicker } from '../components/ui/ReactionPicker';
import { formatMessageTime } from '../utils/formatters';

export const ChatPage = () => {
  const { matchId } = useParams();
  const { user } = useAuth();
  const { startCall } = useCall();
  const navigate = useNavigate();
  const toast = useToast();
  const { t } = useTranslation();

  const [match, setMatch] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);

  // Pagination & infinite scroll
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loadingOlder, setLoadingOlder] = useState(false);

  // Active Date plan for this match
  const [activeDatePlan, setActiveDatePlan] = useState(null);
  const [dateModalOpen, setDateModalOpen] = useState(false);
  const [dateForm, setDateForm] = useState({
    proposedDate: '',
    proposedTime: '19:00',
    location: '',
    dateType: 'COFFEE',
    notes: '',
  });
  const [submittingDate, setSubmittingDate] = useState(false);

  // WebSocket connection status
  const [wsStatus, setWsStatus] = useState('disconnected');

  // Emotional Reactions State
  const [reactionPickerMsgId, setReactionPickerMsgId] = useState(null);
  const [messageReactions, setMessageReactions] = useState({});

  const handleReactToMessage = (msgId, emoji) => {
    setMessageReactions((prev) => {
      const current = prev[msgId] || [];
      const updated = current.includes(emoji)
        ? current.filter((e) => e !== emoji)
        : [...current, emoji];
      return { ...prev, [msgId]: updated };
    });
    setReactionPickerMsgId(null);
  };

  const messagesContainerRef = useRef(null);
  const messagesEndRef = useRef(null);
  const subscriptionRef = useRef(null);

  const scrollToBottom = (smooth = true) => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
    }
  };

  useEffect(() => {
    const unsubscribe = wsService.addStatusListener((status) => {
      setWsStatus(status);
    });
    return unsubscribe;
  }, []);

  const loadDatePlan = async () => {
    try {
      const res = await datePlanApi.getDateForMatch(matchId);
      if (res && res.data) {
        setActiveDatePlan(res.data);
      }
    } catch {
      // Non-critical
    }
  };

  useEffect(() => {
    let isMounted = true;

    const loadChat = async () => {
      setLoading(true);
      setError(null);
      setPage(0);
      setHasMore(true);

      try {
        const [matchRes, msgsRes] = await Promise.all([
          matchApi.getMatchById(matchId),
          chatApi.getMessages(matchId, 0, 30),
        ]);

        if (!isMounted) return;

        if (matchRes.success) {
          setMatch(matchRes.data);
        } else {
          setError(matchRes.message || 'Unable to open conversation.');
          setLoading(false);
          return;
        }

        if (msgsRes.success && Array.isArray(msgsRes.data)) {
          const sorted = [...msgsRes.data].sort(
            (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
          );
          setMessages(sorted);
          if (msgsRes.data.length < 30) {
            setHasMore(false);
          }
        }

        loadDatePlan();
      } catch {
        if (isMounted) setError('Connection interrupted. Please retry.');
      } finally {
        if (isMounted) {
          setLoading(false);
          setTimeout(() => scrollToBottom(false), 50);
        }
      }
    };

    loadChat();

    // Subscribe to STOMP WebSocket topic for this match
    const topic = `/topic/match.${matchId}`;
    wsService.connect(null, () => {
      if (subscriptionRef.current) {
        subscriptionRef.current.unsubscribe();
      }

      subscriptionRef.current = wsService.subscribe(topic, (incomingMessage) => {
        if (!incomingMessage || !incomingMessage.id) return;

        setMessages((prevMessages) => {
          // If message already in list by id, ignore duplicate
          if (prevMessages.some((m) => m.id === incomingMessage.id)) {
            return prevMessages;
          }

          // If reconciling an optimistic temp message from same sender
          const pendingIdx = prevMessages.findIndex(
            (m) => m.isPending && m.senderId === incomingMessage.senderId && m.content === incomingMessage.content
          );

          if (pendingIdx !== -1) {
            const updated = [...prevMessages];
            updated[pendingIdx] = { ...incomingMessage, isPending: false, status: 'SENT' };
            return updated;
          }

          return [...prevMessages, incomingMessage];
        });

        setTimeout(() => scrollToBottom(true), 40);
      });
    });

    return () => {
      isMounted = false;
      if (subscriptionRef.current) {
        subscriptionRef.current.unsubscribe();
        subscriptionRef.current = null;
      }
    };
  }, [matchId]);

  const loadOlderMessages = async () => {
    if (!hasMore || loadingOlder || loading) return;

    const container = messagesContainerRef.current;
    if (!container) return;

    const prevScrollHeight = container.scrollHeight;
    const prevScrollTop = container.scrollTop;

    setLoadingOlder(true);
    const nextPage = page + 1;

    try {
      const res = await chatApi.getMessages(matchId, nextPage, 30);
      if (res.success && Array.isArray(res.data)) {
        if (res.data.length === 0) {
          setHasMore(false);
        } else {
          const olderSorted = [...res.data].sort(
            (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
          );

          setMessages((prev) => {
            const existingIds = new Set(prev.map((m) => m.id));
            const freshOlder = olderSorted.filter((m) => !existingIds.has(m.id));
            if (freshOlder.length === 0) {
              setHasMore(false);
              return prev;
            }
            return [...freshOlder, ...prev];
          });

          setPage(nextPage);
          if (res.data.length < 30) {
            setHasMore(false);
          }

          requestAnimationFrame(() => {
            if (container) {
              container.scrollTop = container.scrollHeight - prevScrollHeight + prevScrollTop;
            }
          });
        }
      } else {
        setHasMore(false);
      }
    } catch {
      toast.error('Unable to load older messages.');
    } finally {
      setLoadingOlder(false);
    }
  };

  const handleScroll = (e) => {
    const { scrollTop } = e.currentTarget;
    if (scrollTop < 50 && hasMore && !loadingOlder && !loading) {
      loadOlderMessages();
    }
  };

    const handleRetryMessage = async (failedMsg) => {
    if (!failedMsg || !failedMsg.content) return;
    setMessages((prev) =>
      prev.map((m) => (m.id === failedMsg.id ? { ...m, status: 'SENDING' } : m))
    );
    try {
      const res = await chatApi.sendMessage(matchId, failedMsg.content, 'TEXT');
      if (res.success && res.data?.id) {
        const serverMessage = res.data;
        setMessages((prev) =>
          prev.map((m) =>
            m.id === failedMsg.id ? { ...serverMessage, isPending: false, status: 'SENT' } : m
          )
        );
      }
    } catch {
      setMessages((prev) =>
        prev.map((m) => (m.id === failedMsg.id ? { ...m, status: 'FAILED' } : m))
      );
      toast.error('Retry failed. Please check connection.');
    }
  };

  const handleSendMessage = async (e) => {
    if (e) e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed || sending) return;

    const tempId = 'temp_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
    const optimisticMessage = {
      id: tempId,
      matchId: Number(matchId),
      senderId: user?.id,
      content: trimmed,
      messageType: 'TEXT',
      createdAt: new Date().toISOString(),
      isPending: true,
      status: 'SENDING',
    };

    setMessages((prev) => [...prev, optimisticMessage]);
    setInputText('');
    setSending(true);
    setTimeout(() => scrollToBottom(true), 40);

    try {
      const res = await chatApi.sendMessage(matchId, trimmed, 'TEXT');
      if (res.success && res.data?.id) {
        const serverMessage = res.data;
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === tempId ? { ...serverMessage, isPending: false, status: 'SENT' } : msg
          )
        );
      }
    } catch {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === tempId ? { ...msg, isPending: false, status: 'FAILED' } : msg
        )
      );
      toast.error('Message failed to send.');
    } finally {
      setSending(false);
    }
  };

  const handleProposeDate = async (e) => {
    e.preventDefault();
    if (!dateForm.proposedDate) {
      toast.warning('Please select a date.');
      return;
    }

    setSubmittingDate(true);
    try {
      const payload = {
        matchId: Number(matchId),
        proposedDate: dateForm.proposedDate,
        proposedTime: dateForm.proposedTime,
        location: dateForm.location.trim() || 'Cozy Café / Quiet Venue',
        dateType: dateForm.dateType,
        notes: dateForm.notes.trim() || 'Looking forward to meeting in person!',
      };

      const res = await datePlanApi.proposeDate(payload);
      if (res && res.data) {
        toast.success(t('dates.invitationSent', 'Date invitation sent successfully!'));
        setDateModalOpen(false);
        loadDatePlan();
      } else {
        toast.error('Unable to send date invitation.');
      }
    } catch (err) {
      toast.error('Failed to propose date: ' + (err.message || 'Error'));
    } finally {
      setSubmittingDate(false);
    }
  };

  const partner = match?.matchedUser || match?.otherUser || match;
  const partnerName = partner
    ? (partner.firstName ? (partner.firstName + ' ' + (partner.lastName || '')).trim() : partner.name || 'Member')
    : 'Member';
  const photoUrl = partner?.primaryPhotoUrl || partner?.photoUrl;
  const partnerId = partner?.id || partner?.userId;

  if (loading) {
    return (
      <div style={{ maxWidth: '820px', width: '100%', margin: '0 auto', padding: '24px 16px' }}>
        <SkeletonLoader count={3} type="card" />
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ maxWidth: '440px', margin: '40px auto', padding: '0 20px' }}>
        <ErrorState message={error} onRetry={() => navigate('/matches')} />
      </div>
    );
  }

  return (
    <div
      style={{
        maxWidth: '860px',
        width: '100%',
        margin: '0 auto',
        height: 'calc(100dvh - var(--header-height))',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#FFFFFF',
        borderLeft: '1px solid var(--color-border)',
        borderRight: '1px solid var(--color-border)',
      }}
    >
      {/* Top Header */}
      {/* Top Header */}
      <div
        className="chat-header-container"
        style={{
          padding: '12px 18px',
          borderBottom: '1px solid var(--color-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: 'rgba(255, 255, 255, 0.96)',
          backdropFilter: 'blur(8px)',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1 }}>
          <button
            type="button"
            onClick={() => navigate('/messages')}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--color-text-secondary)',
              padding: '4px',
              flexShrink: 0,
            }}
          >
            <ArrowLeft size={20} />
          </button>

          <div
            onClick={() => partnerId && navigate('/profile/' + partnerId)}
            style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', minWidth: 0 }}
          >
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <img
                src={photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'}
                alt={partnerName}
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: 'var(--radius-full)',
                  objectFit: 'cover',
                  border: '1.5px solid var(--color-border)',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  bottom: 0,
                  right: 0,
                  width: '10px',
                  height: '10px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: wsStatus === 'connected' ? 'var(--color-success)' : 'var(--color-text-tertiary)',
                  border: '1.5px solid #FFFFFF',
                }}
              />
            </div>

            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <h3
                  style={{
                    fontFamily: 'var(--font-family-brand)',
                    fontSize: '15px',
                    fontWeight: '700',
                    color: 'var(--color-text-primary)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {partnerName}
                </h3>
                <VerificationBadge status={partner?.verificationStatus || (partner?.isVerified ? 'APPROVED' : 'NOT_SUBMITTED')} size="sm" showText={false} />
              </div>
              <span style={{ fontSize: '11.5px', color: wsStatus === 'connected' ? 'var(--color-success)' : 'var(--color-text-tertiary)', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {wsStatus === 'connected' ? t('chat.online', 'Online Now') : 'Encrypted Connection'}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons: Audio Call, Video Call, Propose a Date */}
        <div className="chat-header-actions" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          <button
            type="button"
            onClick={() => startCall(Number(matchId), 'AUDIO')}
            className="chat-header-btn audio-btn"
            title="Start HD Audio Call"
            aria-label="Start HD Audio Call"
          >
            <Phone size={15} />
            <span className="chat-btn-text">Audio</span>
          </button>

          <button
            type="button"
            onClick={() => startCall(Number(matchId), 'VIDEO')}
            className="chat-header-btn video-btn"
            title="Start HD Video Call"
            aria-label="Start HD Video Call"
          >
            <Video size={15} />
            <span className="chat-btn-text">Video</span>
          </button>

          <button
            type="button"
            onClick={() => setDateModalOpen(true)}
            className="chat-header-btn date-btn"
            title="Propose a Date"
            aria-label="Propose a Date"
          >
            <Calendar size={14} />
            <span className="chat-btn-text">{t('chat.proposeDateAction', 'Date')}</span>
          </button>
        </div>
      </div>

      {/* Active Date Banner if any exists */}
      {activeDatePlan && (
        <div
          style={{
            padding: '10px 18px',
            backgroundColor: 'var(--color-accent-gold-soft)',
            borderBottom: '1px solid var(--color-accent-gold-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            fontSize: '12.5px',
            color: 'var(--color-accent-gold-text)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Calendar size={15} />
            <span>
              <strong>First Date Plan:</strong> {activeDatePlan.status} • {activeDatePlan.proposedDate} at {activeDatePlan.location || 'Venue'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => navigate('/dates')}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--color-primary)',
              fontWeight: '700',
              fontSize: '12px',
              cursor: 'pointer',
            }}
          >
            View Journey →
          </button>
        </div>
      )}

      {/* Messages Scroll Container */}
      <div
        ref={messagesContainerRef}
        onScroll={handleScroll}
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '18px 20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          backgroundColor: 'var(--color-canvas)',
        }}
      >
        {loadingOlder && (
          <div style={{ textAlign: 'center', padding: '6px 0', fontSize: '11.5px', color: 'var(--color-text-tertiary)' }}>
            Loading older conversation...
          </div>
        )}

        {messages.length === 0 ? (
          <div style={{ margin: 'auto 0', textAlign: 'center', padding: '36px 20px' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: 'var(--radius-full)', backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px auto' }}>
              <Heart size={28} fill="var(--color-primary)" />
            </div>
            <h4 style={{ fontFamily: 'var(--font-family-brand)', fontSize: '18px', fontWeight: '700', marginBottom: '6px' }}>
              {t('chat.noMessagesTitle', 'Begin Your Conversation')}
            </h4>
            <p style={{ fontSize: '13.5px', color: 'var(--color-text-secondary)', maxWidth: '400px', margin: '0 auto 20px auto', lineHeight: '1.5' }}>
              {t('chat.noMessagesDesc', 'Connect with intentionality. Send a message, or connect face-to-face via encrypted voice or video call.')}
            </p>

            {/* Quick Call Options in Chat Greeting */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', flexWrap: 'wrap', maxWidth: '440px', margin: '0 auto' }}>
              <button
                type="button"
                onClick={() => startCall(Number(matchId), 'AUDIO')}
                className="chat-starter-call-btn audio-starter"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '9px 16px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: 'var(--color-primary-soft)',
                  color: 'var(--color-primary)',
                  border: '1.5px solid var(--color-primary-border)',
                  fontSize: '13px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 1px 3px rgba(184, 50, 79, 0.1)',
                }}
              >
                <Phone size={15} />
                <span>Start Audio Call</span>
              </button>

              <button
                type="button"
                onClick={() => startCall(Number(matchId), 'VIDEO')}
                className="chat-starter-call-btn video-starter"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '9px 16px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: '#F0FDF4',
                  color: '#15803D',
                  border: '1.5px solid #BBF7D0',
                  fontSize: '13px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 1px 3px rgba(21, 128, 61, 0.1)',
                }}
              >
                <Video size={15} />
                <span>Start Video Call</span>
              </button>
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            if (msg.messageType === 'CALL' || msg.content?.startsWith('📹') || msg.content?.startsWith('📞')) {
              return <CallHistoryItem key={msg.id} message={msg} currentUserId={user?.id} />;
            }

            const isMe = msg.senderId === user?.id;
            const msgReactions = messageReactions[msg.id] || [];

            return (
              <div
                key={msg.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: isMe ? 'flex-end' : 'flex-start',
                  maxWidth: '78%',
                  alignSelf: isMe ? 'flex-end' : 'flex-start',
                  position: 'relative',
                  marginBottom: '2px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexDirection: isMe ? 'row-reverse' : 'row' }}>
                  {/* Bubble */}
                  <div
                    style={{
                      padding: '12px 18px',
                      borderRadius: isMe ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
                      background: isMe ? 'var(--gradient-romantic)' : '#FFFFFF',
                      color: isMe ? '#FFFFFF' : 'var(--color-text-primary)',
                      boxShadow: isMe ? '0 4px 16px rgba(184, 50, 79, 0.24)' : 'var(--shadow-card)',
                      border: isMe ? 'none' : '1px solid var(--color-border)',
                      fontSize: '14.5px',
                      lineHeight: '1.5',
                      wordBreak: 'break-word',
                      position: 'relative',
                    }}
                  >
                    {msg.content}
                  </div>

                  {/* Reaction trigger */}
                  <div style={{ position: 'relative' }}>
                    <button
                      type="button"
                      onClick={() => setReactionPickerMsgId(reactionPickerMsgId === msg.id ? null : msg.id)}
                      title="Add reaction"
                      aria-label="Add reaction"
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: 'var(--radius-full)',
                        border: '1px solid var(--color-border)',
                        backgroundColor: '#FFFFFF',
                        color: 'var(--color-text-tertiary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        boxShadow: 'var(--shadow-subtle)',
                        opacity: 0.85,
                        transition: 'all var(--transition-fast)',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = 'var(--color-primary)';
                        e.currentTarget.style.transform = 'scale(1.12)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = 'var(--color-text-tertiary)';
                        e.currentTarget.style.transform = 'scale(1)';
                      }}
                    >
                      <Smile size={14} />
                    </button>

                    {reactionPickerMsgId === msg.id && (
                      <ReactionPicker
                        onSelect={(emoji) => handleReactToMessage(msg.id, emoji)}
                        onClose={() => setReactionPickerMsgId(null)}
                        position="top"
                      />
                    )}
                  </div>
                </div>

                {/* Active Message Reactions Display */}
                {msgReactions.length > 0 && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      marginTop: '4px',
                      padding: '2px 8px',
                      backgroundColor: '#FFFFFF',
                      borderRadius: 'var(--radius-full)',
                      border: '1px solid var(--color-border)',
                      boxShadow: 'var(--shadow-subtle)',
                      fontSize: '13px',
                      animation: 'reactionPop 240ms cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
                    }}
                  >
                    {msgReactions.map((emoji, idx) => (
                      <span key={idx} style={{ cursor: 'pointer' }} onClick={() => handleReactToMessage(msg.id, emoji)}>
                        {emoji}
                      </span>
                    ))}
                  </div>
                )}

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '11px',
                    color: 'var(--color-text-tertiary)',
                    marginTop: '3px',
                    padding: '0 4px',
                  }}
                >
                  <span>{formatMessageTime(msg.createdAt)}</span>
                  {isMe && (
                    msg.status === 'SENDING' ? (
                      <Loader2 size={11} className="animate-spin" />
                    ) : msg.status === 'FAILED' ? (
                      <button
                        type="button"
                        onClick={() => handleRetryMessage(msg)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '3px',
                          border: 'none',
                          background: 'none',
                          color: 'var(--color-danger, #E03131)',
                          fontSize: '11px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          padding: 0,
                        }}
                        title="Tap to retry sending"
                      >
                        <AlertCircle size={12} />
                        <span>Retry</span>
                      </button>
                    ) : (
                      <CheckCheck size={13} color="var(--color-primary)" />
                    )
                  )}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Emotional Suggestion Toolbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '6px 18px',
          backgroundColor: '#FFFFFF',
          borderTop: '1px solid var(--color-border-subtle)',
          overflowX: 'auto',
        }}
      >
        <span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', fontWeight: '600', whiteSpace: 'nowrap' }}>
          Quick reactions:
        </span>
        {['❤️', '✨', '🥰', '😍', '☕', '💌', '🌸', '🥂'].map((em) => (
          <button
            key={em}
            type="button"
            onClick={() => setInputText((prev) => (prev ? `${prev} ${em}` : em))}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '16px',
              padding: '2px 6px',
              borderRadius: 'var(--radius-sm)',
              cursor: 'pointer',
              transition: 'transform var(--transition-fast)',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.25)')}
            onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
          >
            {em}
          </button>
        ))}
      </div>

      {/* Message Composer */}
      <form
        onSubmit={handleSendMessage}
        style={{
          padding: '10px 18px calc(12px + env(safe-area-inset-bottom, 0px)) 18px',
          borderTop: '1px solid var(--color-border)',
          backgroundColor: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}
      >
        {/* Quick Call Action triggers */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
          <button
            type="button"
            onClick={() => startCall(Number(matchId), 'AUDIO')}
            title="Start Audio Call"
            aria-label="Start Audio Call"
            className="composer-call-btn"
            style={{
              width: '38px',
              height: '38px',
              borderRadius: 'var(--radius-full)',
              border: '1.5px solid var(--color-primary-border)',
              backgroundColor: 'var(--color-primary-soft)',
              color: 'var(--color-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            <Phone size={16} />
          </button>
          <button
            type="button"
            onClick={() => startCall(Number(matchId), 'VIDEO')}
            title="Start Video Call"
            aria-label="Start Video Call"
            className="composer-call-btn"
            style={{
              width: '38px',
              height: '38px',
              borderRadius: 'var(--radius-full)',
              border: '1.5px solid #BBF7D0',
              backgroundColor: '#F0FDF4',
              color: '#15803D',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            <Video size={16} />
          </button>
        </div>

        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={t('chat.inputPlaceholder', 'Type a thoughtful, intentional message...')}
          style={{
            flex: 1,
            height: '46px',
            padding: '0 16px',
            borderRadius: 'var(--radius-full)',
            border: '1.5px solid var(--color-border)',
            backgroundColor: 'var(--color-surface-subtle)',
            fontSize: '14px',
            outline: 'none',
            transition: 'all var(--transition-fast)',
            minWidth: 0,
          }}
          onFocus={(e) => {
            e.currentTarget.style.backgroundColor = '#FFFFFF';
            e.currentTarget.style.borderColor = 'var(--color-primary)';
          }}
          onBlur={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--color-surface-subtle)';
            e.currentTarget.style.borderColor = 'var(--color-border)';
          }}
        />

        <button
          type="submit"
          disabled={!inputText.trim() || sending}
          style={{
            width: '46px',
            height: '46px',
            borderRadius: 'var(--radius-full)',
            border: 'none',
            background: !inputText.trim() ? '#EAE7E1' : 'var(--gradient-romantic)',
            color: !inputText.trim() ? '#9BA4B2' : '#FFFFFF',
            cursor: !inputText.trim() ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: !inputText.trim() ? 'none' : 'var(--shadow-romantic)',
            transition: 'all var(--transition-base)',
            flexShrink: 0,
          }}
          className="btn-press"
          aria-label="Send message"
        >
          {sending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
        </button>
      </form>

      {/* Propose a Date Modal */}
      <Modal
        isOpen={dateModalOpen}
        onClose={() => setDateModalOpen(false)}
        title={t('dates.scheduleDate', 'Propose First Date')}
      >
        <form onSubmit={handleProposeDate} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: '1.5' }}>
            Invite {partnerName} to meet in the real world. Let's Meet encourages meeting in comfortable, public, verified spaces.
          </p>

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
              Date *
            </label>
            <input
              type="date"
              value={dateForm.proposedDate}
              onChange={(e) => setDateForm((p) => ({ ...p, proposedDate: e.target.value }))}
              required
              min={new Date().toISOString().split('T')[0]}
              style={{
                width: '100%',
                height: '44px',
                padding: '0 14px',
                borderRadius: 'var(--radius-lg)',
                border: '1.5px solid var(--color-border)',
                fontSize: '14px',
                outline: 'none',
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                Time
              </label>
              <input
                type="time"
                value={dateForm.proposedTime}
                onChange={(e) => setDateForm((p) => ({ ...p, proposedTime: e.target.value }))}
                style={{
                  width: '100%',
                  height: '44px',
                  padding: '0 12px',
                  borderRadius: 'var(--radius-lg)',
                  border: '1.5px solid var(--color-border)',
                  fontSize: '14px',
                  outline: 'none',
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                Experience Type
              </label>
              <select
                value={dateForm.dateType}
                onChange={(e) => setDateForm((p) => ({ ...p, dateType: e.target.value }))}
                style={{
                  width: '100%',
                  height: '44px',
                  padding: '0 12px',
                  borderRadius: 'var(--radius-lg)',
                  border: '1.5px solid var(--color-border)',
                  fontSize: '13.5px',
                  outline: 'none',
                }}
              >
                <option value="COFFEE">Artisan Coffee / Tea</option>
                <option value="DINNER">Intimate Dinner</option>
                <option value="ART_WALK">Museum or Art Gallery</option>
                <option value="OUTDOORS">Nature Walk / Scenic Park</option>
                <option value="CASUAL">Casual Meetup</option>
              </select>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
              Suggested Venue / Location
            </label>
            <input
              type="text"
              value={dateForm.location}
              onChange={(e) => setDateForm((p) => ({ ...p, location: e.target.value }))}
              placeholder="e.g. Subko Specialty Coffee, Bandra"
              style={{
                width: '100%',
                height: '44px',
                padding: '0 14px',
                borderRadius: 'var(--radius-lg)',
                border: '1.5px solid var(--color-border)',
                fontSize: '14px',
                outline: 'none',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
              Thoughtful Note
            </label>
            <textarea
              value={dateForm.notes}
              onChange={(e) => setDateForm((p) => ({ ...p, notes: e.target.value }))}
              placeholder="e.g. Would love to share an unhurried conversation over specialty coffee..."
              rows={3}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 'var(--radius-lg)',
                border: '1.5px solid var(--color-border)',
                fontSize: '13.5px',
                outline: 'none',
                resize: 'vertical',
              }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
            <SecondaryButton onClick={() => setDateModalOpen(false)} size="sm">
              {t('common.cancel', 'Cancel')}
            </SecondaryButton>
            <PrimaryButton
              type="submit"
              loading={submittingDate}
              disabled={submittingDate}
              icon={Calendar}
              size="sm"
            >
              Send Date Invitation
            </PrimaryButton>
          </div>
        </form>
      </Modal>

      {/* Responsive Styles for Call & Header Actions */}
      <style>{`
        .chat-header-btn {
          display: inline-flex;
          align-items: center;
          justifyContent: center;
          gap: 6px;
          height: 36px;
          padding: 0 14px;
          border-radius: var(--radius-full);
          font-family: var(--font-family-brand);
          font-weight: 700;
          font-size: 12.5px;
          cursor: pointer;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          flex-shrink: 0;
          border: 1.5px solid;
        }
        .chat-header-btn.audio-btn {
          background-color: var(--color-primary-soft);
          color: var(--color-primary);
          border-color: var(--color-primary-border);
          box-shadow: 0 1px 3px rgba(184, 50, 79, 0.12);
        }
        .chat-header-btn.audio-btn:hover {
          background-color: var(--color-primary);
          color: #FFFFFF;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(184, 50, 79, 0.25);
        }
        .chat-header-btn.video-btn {
          background-color: #F0FDF4;
          color: #15803D;
          border-color: #BBF7D0;
          box-shadow: 0 1px 3px rgba(21, 128, 61, 0.12);
        }
        .chat-header-btn.video-btn:hover {
          background-color: #16A34A;
          color: #FFFFFF;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(22, 163, 74, 0.25);
        }
        .chat-header-btn.date-btn {
          background-color: var(--color-accent-gold-soft);
          color: var(--color-accent-gold-text);
          border-color: var(--color-accent-gold-border);
          box-shadow: 0 1px 4px rgba(197, 160, 89, 0.15);
        }
        .chat-header-btn.date-btn:hover {
          background-color: var(--color-accent-gold);
          color: #FFFFFF;
          transform: translateY(-1px);
        }
        .composer-call-btn:hover {
          transform: scale(1.08);
        }
        .chat-starter-call-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        @media (max-width: 640px) {
          .chat-header-container {
            padding: 10px 12px !important;
          }
          .chat-header-btn {
            width: 36px !important;
            height: 36px !important;
            padding: 0 !important;
          }
          .chat-header-btn .chat-btn-text {
            display: none !important;
          }
          .chat-header-actions {
            gap: 6px !important;
          }
        }
        @media (max-width: 360px) {
          .chat-header-btn {
            width: 34px !important;
            height: 34px !important;
          }
          .chat-header-actions {
            gap: 4px !important;
          }
        }
      `}</style>
    </div>
  );
};

export default ChatPage;
