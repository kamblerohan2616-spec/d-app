import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, NavLink } from 'react-router-dom';
import {
  ArrowLeft,
  Send,
  Loader2,
  RefreshCw,
  Check,
  CheckCheck,
} from 'lucide-react';
import chatApi from '../api/chatApi';
import matchApi from '../api/matchApi';
import wsService from '../api/websocket';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { VerificationBadge } from '../components/ui/Badges';
import { SkeletonLoader, ErrorState } from '../components/ui/Feedback';

export const ChatPage = () => {
  const { matchId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [match, setMatch] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);

  const messagesEndRef = useRef(null);
  const subscriptionRef = useRef(null);

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Load match details and initial message history
  useEffect(() => {
    let isMounted = true;

    const loadChat = async () => {
      setLoading(true);
      setError(null);
      try {
        const [matchRes, msgsRes] = await Promise.all([
          matchApi.getMatchById(matchId),
          chatApi.getMessages(matchId, 0, 50),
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
          // Sort messages ascending by creation time
          const sorted = [...msgsRes.data].sort(
            (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
          );
          setMessages(sorted);
        }

        // Mark as read
        chatApi.markAsRead(matchId).catch(() => {});
      } catch (err) {
        if (isMounted) setError('Failed to connect to conversation.');
      } finally {
        if (isMounted) {
          setLoading(false);
          setTimeout(scrollToBottom, 100);
        }
      }
    };

    loadChat();

    // Subscribe to WebSocket broadcast topic: /topic/match.{matchId}
    const sub = wsService.subscribeToMatch(matchId, (incomingMessage) => {
      if (!incomingMessage || !incomingMessage.id) return;

      setMessages((prevMessages) => {
        // Prevent duplicate rendering: check if message ID already exists
        const exists = prevMessages.some((m) => m.id === incomingMessage.id);
        if (exists) {
          return prevMessages;
        }

        // Reconcile: check if this matches an optimistic pending message from current user
        const pendingIdx = prevMessages.findIndex(
          (m) => m.isPending && m.content === incomingMessage.content
        );

        if (pendingIdx !== -1) {
          const updated = [...prevMessages];
          updated[pendingIdx] = { ...incomingMessage, isPending: false, status: 'SENT' };
          return updated;
        }

        // Otherwise append incoming message from the other party
        return [...prevMessages, incomingMessage];
      });

      setTimeout(scrollToBottom, 50);
    });

    subscriptionRef.current = sub;

    return () => {
      isMounted = false;
      if (subscriptionRef.current && typeof subscriptionRef.current.unsubscribe === 'function') {
        try {
          subscriptionRef.current.unsubscribe();
        } catch (_) {}
      }
    };
  }, [matchId]);

  // Authoritative REST Send Message Handler (NO STOMP dual-send!)
  const handleSendMessage = async (textToSend = inputText) => {
    const trimmed = textToSend.trim();
    if (!trimmed || sending) return;

    const tempId = `temp_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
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

    // Add optimistic message to list and clear input
    setMessages((prev) => [...prev, optimisticMessage]);
    setInputText('');
    setSending(true);
    setTimeout(scrollToBottom, 50);

    try {
      // ONLY call the authoritative REST endpoint. Backend persists and broadcasts to WebSocket.
      const res = await chatApi.sendMessage(matchId, trimmed, 'TEXT');

      if (res.success && res.data?.id) {
        const serverMessage = res.data;
        // Reconcile optimistic message with server message
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === tempId ? { ...serverMessage, isPending: false, status: 'SENT' } : msg
          )
        );
      } else {
        // Mark optimistic message as failed with retry
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === tempId ? { ...msg, isPending: false, status: 'FAILED' } : msg
          )
        );
        toast.error(res.message || 'Failed to send message.');
      }
    } catch {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === tempId ? { ...msg, isPending: false, status: 'FAILED' } : msg
        )
      );
      toast.error('Network failure while sending message.');
    } finally {
      setSending(false);
    }
  };

  const handleRetry = (failedMsg) => {
    // Remove failed message and re-send
    setMessages((prev) => prev.filter((m) => m.id !== failedMsg.id));
    handleSendMessage(failedMsg.content);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const partner = match?.matchedUser || match?.otherUser || match;
  const partnerName = partner?.firstName
    ? `${partner.firstName} ${partner.lastName || ''}`.trim()
    : partner?.name || 'Match';
  const partnerPhoto = partner?.primaryPhotoUrl || partner?.photoUrl;
  const partnerInitial = partnerName.charAt(0) || 'M';

  return (
    <div
      style={{
        maxWidth: '840px',
        width: '100%',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        height: 'calc(100vh - var(--header-height) - 16px)',
        backgroundColor: '#FFFFFF',
        borderRadius: 'var(--radius-xl)',
        border: '1px solid var(--color-border)',
        boxShadow: 'var(--shadow-card)',
        overflow: 'hidden',
      }}
    >
      {/* Chat Top Header */}
      <div
        style={{
          padding: '14px 20px',
          borderBottom: '1px solid var(--color-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: '#FFFFFF',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            onClick={() => navigate('/matches')}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--color-text-secondary)',
              padding: '6px',
              borderRadius: 'var(--radius-sm)',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <ArrowLeft size={20} />
          </button>

          {/* Partner Avatar */}
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--color-primary-soft)',
              color: 'var(--color-primary)',
              fontWeight: '700',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
              flexShrink: 0,
            }}
          >
            {partnerPhoto ? (
              <img
                src={partnerPhoto}
                alt={partnerName}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            ) : (
              partnerInitial
            )}
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '15px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
                {partnerName}
              </span>
              {partner?.isVerified && <VerificationBadge size="sm" showText={false} />}
            </div>
            <span style={{ fontSize: '12px', color: 'var(--color-success)', fontWeight: '500' }}>
              Authenticated Match Conversation
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {partner?.userId && (
            <NavLink
              to={`/profile/${partner.userId}`}
              style={{
                fontSize: '12px',
                color: 'var(--color-primary)',
                fontWeight: '600',
                padding: '6px 12px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-primary-soft)',
                textDecoration: 'none',
              }}
            >
              View Dossier
            </NavLink>
          )}
        </div>
      </div>

      {/* Messages Stream */}
      <div
        style={{
          flex: 1,
          padding: '20px',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          backgroundColor: 'var(--color-canvas)',
        }}
      >
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <SkeletonLoader count={4} type="text" />
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={() => navigate('/matches')} />
        ) : messages.length === 0 ? (
          <div
            style={{
              margin: 'auto',
              textAlign: 'center',
              maxWidth: '360px',
              padding: '32px 16px',
            }}
          >
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'var(--color-primary-soft)',
                color: 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 12px auto',
              }}
            >
              <Send size={24} />
            </div>
            <h4 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '6px' }}>
              Beginning of Conversation
            </h4>
            <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: '1.5' }}>
              You both connected intentionally. Break the ice with a thoughtful observation or sincere question.
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.senderId === user?.id;
            const isFailed = msg.status === 'FAILED';
            const isPending = msg.status === 'SENDING' || msg.isPending;

            return (
              <div
                key={msg.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: isMe ? 'flex-end' : 'flex-start',
                }}
              >
                <div
                  style={{
                    maxWidth: '75%',
                    padding: '12px 16px',
                    borderRadius: isMe ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                    backgroundColor: isMe
                      ? isFailed
                        ? 'var(--color-danger-soft)'
                        : 'var(--color-primary)'
                      : '#FFFFFF',
                    color: isMe ? (isFailed ? 'var(--color-danger)' : '#FFFFFF') : 'var(--color-text-primary)',
                    border: isMe
                      ? isFailed
                        ? '1px solid var(--color-danger-border)'
                        : 'none'
                      : '1px solid var(--color-border)',
                    boxShadow: 'var(--shadow-subtle)',
                    fontSize: '14px',
                    lineHeight: '1.5',
                    wordBreak: 'break-word',
                    position: 'relative',
                  }}
                >
                  {msg.content}
                </div>

                {/* Message Meta / Status */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    marginTop: '4px',
                    fontSize: '11px',
                    color: 'var(--color-text-tertiary)',
                  }}
                >
                  <span>
                    {msg.createdAt
                      ? new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                      : ''}
                  </span>

                  {isMe && (
                    <>
                      {isPending ? (
                        <Loader2 size={12} className="animate-spin" />
                      ) : isFailed ? (
                        <button
                          onClick={() => handleRetry(msg)}
                          style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            color: 'var(--color-danger)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '2px',
                            fontSize: '11px',
                            fontWeight: '600',
                          }}
                        >
                          <RefreshCw size={11} /> Retry
                        </button>
                      ) : msg.isRead ? (
                        <CheckCheck size={13} color="var(--color-primary)" />
                      ) : (
                        <Check size={13} />
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Composer Bar */}
      <div
        style={{
          padding: '16px 20px',
          borderTop: '1px solid var(--color-border)',
          backgroundColor: '#FFFFFF',
          display: 'flex',
          alignItems: 'flex-end',
          gap: '12px',
        }}
      >
        <textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type an intentional message... (Enter to send, Shift+Enter for newline)"
          rows={1}
          disabled={sending}
          style={{
            flex: 1,
            maxHeight: '120px',
            minHeight: '44px',
            padding: '10px 14px',
            fontSize: '14px',
            border: '1.5px solid var(--color-border)',
            borderRadius: 'var(--radius-lg)',
            outline: 'none',
            fontFamily: 'inherit',
            resize: 'none',
            color: 'var(--color-text-primary)',
          }}
        />

        <button
          onClick={() => handleSendMessage()}
          disabled={sending || !inputText.trim()}
          style={{
            height: '44px',
            padding: '0 20px',
            backgroundColor: sending || !inputText.trim() ? '#E8E5DF' : 'var(--color-primary)',
            color: sending || !inputText.trim() ? '#8C94A0' : '#FFFFFF',
            border: 'none',
            borderRadius: 'var(--radius-lg)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            fontWeight: '600',
            fontFamily: 'var(--font-family-brand)',
            fontSize: '14px',
            cursor: sending || !inputText.trim() ? 'not-allowed' : 'pointer',
            transition: 'all var(--transition-fast)',
            flexShrink: 0,
          }}
        >
          {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
          <span>Send</span>
        </button>
      </div>
    </div>
  );
};

export default ChatPage;
