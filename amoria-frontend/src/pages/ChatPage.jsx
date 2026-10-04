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
import { formatMessageTime } from '../utils/formatters';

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

  // Pagination & infinite scroll
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loadingOlder, setLoadingOlder] = useState(false);

  // WebSocket connection status
  const [wsStatus, setWsStatus] = useState('disconnected');

  const messagesContainerRef = useRef(null);
  const messagesEndRef = useRef(null);
  const subscriptionRef = useRef(null);
  const shouldScrollToBottomRef = useRef(true);

  // Auto scroll to bottom
  const scrollToBottom = (smooth = true) => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
    }
  };

  // Subscribe to WS connection status
  useEffect(() => {
    const unsubscribe = wsService.addStatusListener((status) => {
      setWsStatus(status);
    });
    return unsubscribe;
  }, []);

  // Load match details and initial message history (page 0)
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
          // Sort messages ascending by creation time
          const sorted = [...msgsRes.data].sort(
            (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
          );
          setMessages(sorted);
          if (msgsRes.data.length < 30) {
            setHasMore(false);
          }
        } else {
          setHasMore(false);
        }

        // Mark as read
        chatApi.markAsRead(matchId).catch(() => {});
      } catch {
        if (isMounted) setError('Failed to connect to conversation.');
      } finally {
        if (isMounted) {
          setLoading(false);
          setTimeout(() => scrollToBottom(false), 80);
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

      setTimeout(() => scrollToBottom(true), 50);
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

  // Load older messages when scrolling upwards (pagination)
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

          // Preserve exact scroll position after prepend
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
    setTimeout(() => scrollToBottom(true), 40);

    try {
      // ONLY call authoritative REST endpoint. Backend persists and broadcasts to WebSocket.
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
    <div className="chat-page-container">
      {/* Chat Top Header */}
      <div className="chat-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
          <button
            onClick={() => navigate('/matches')}
            aria-label="Back to matches"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--color-text-secondary)',
              padding: '8px',
              borderRadius: 'var(--radius-sm)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              minWidth: '40px',
              minHeight: '40px',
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

          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', overflow: 'hidden' }}>
              <span
                style={{
                  fontSize: '15px',
                  fontWeight: '700',
                  color: 'var(--color-text-primary)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {partnerName}
              </span>
              {partner?.isVerified && <VerificationBadge size="sm" showText={false} />}
            </div>

            {/* Connection state & match status */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
              <span
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  backgroundColor:
                    wsStatus === 'connected'
                      ? 'var(--color-success)'
                      : wsStatus === 'connecting'
                      ? 'var(--color-warning)'
                      : 'var(--color-text-tertiary)',
                  display: 'inline-block',
                }}
              />
              <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)', fontWeight: '500' }}>
                {wsStatus === 'connected' ? 'Connected' : wsStatus === 'connecting' ? 'Reconnecting...' : 'Direct Message'}
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          {partner?.userId && (
            <NavLink
              to={`/profile/${partner.userId}`}
              style={{
                fontSize: '12px',
                color: 'var(--color-primary)',
                fontWeight: '600',
                padding: '8px 12px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-primary-soft)',
                textDecoration: 'none',
                minHeight: '36px',
                display: 'inline-flex',
                alignItems: 'center',
              }}
            >
              View Profile
            </NavLink>
          )}
        </div>
      </div>

      {/* Messages Stream Container */}
      <div
        ref={messagesContainerRef}
        onScroll={handleScroll}
        className="chat-messages-container"
      >
        {/* Loading older spinner */}
        {loadingOlder && (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px', padding: '10px 0' }}>
            <Loader2 size={16} className="animate-spin" color="var(--color-primary)" />
            <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>Loading older messages...</span>
          </div>
        )}

        {!hasMore && messages.length >= 30 && (
          <div style={{ textAlign: 'center', fontSize: '11px', color: 'var(--color-text-tertiary)', padding: '8px 0' }}>
            Beginning of conversation history
          </div>
        )}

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
              Connected with {partnerName}
            </h4>
            <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: '1.5' }}>
              You both connected! Say hello with a thoughtful observation or sincere question.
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
                  className="chat-bubble"
                  style={{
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
                    borderRadius: isMe ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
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
                    {formatMessageTime(msg.createdAt)}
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
      <div className="chat-composer">
        <textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message... (Enter to send, Shift+Enter for newline)"
          rows={1}
          disabled={sending}
          className="chat-textarea"
        />

        <button
          onClick={() => handleSendMessage()}
          disabled={sending || !inputText.trim()}
          className="chat-send-btn"
          aria-label="Send message"
        >
          {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
          <span className="send-text">Send</span>
        </button>
      </div>

      <style>{`
        .chat-page-container {
          max-width: 840px;
          width: 100%;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          height: calc(100vh - var(--header-height) - 16px);
          background-color: #FFFFFF;
          border-radius: var(--radius-xl);
          border: 1px solid var(--color-border);
          box-shadow: var(--shadow-card);
          overflow: hidden;
        }

        .chat-header {
          padding: 14px 20px;
          border-bottom: 1px solid var(--color-border);
          display: flex;
          align-items: center;
          justify-content: space-between;
          background-color: #FFFFFF;
          flex-shrink: 0;
        }

        .chat-messages-container {
          flex: 1;
          padding: 20px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 12px;
          background-color: var(--color-canvas);
          overscroll-behavior-y: contain;
        }

        .chat-bubble {
          max-width: 75%;
          padding: 12px 16px;
          box-shadow: var(--shadow-subtle);
          font-size: 14px;
          line-height: 1.5;
          word-break: break-word;
          position: relative;
        }

        .chat-composer {
          padding: 14px 20px;
          border-top: 1px solid var(--color-border);
          background-color: #FFFFFF;
          display: flex;
          align-items: flex-end;
          gap: 12px;
          flex-shrink: 0;
        }

        .chat-textarea {
          flex: 1;
          max-height: 120px;
          min-height: 44px;
          padding: 10px 14px;
          font-size: 14px;
          border: 1.5px solid var(--color-border);
          border-radius: var(--radius-lg);
          outline: none;
          font-family: inherit;
          resize: none;
          color: var(--color-text-primary);
          background-color: #FFFFFF;
          line-height: 1.4;
        }

        .chat-textarea:focus {
          border-color: var(--color-primary);
        }

        .chat-send-btn {
          height: 44px;
          min-width: 44px;
          padding: 0 18px;
          background-color: var(--color-primary);
          color: #FFFFFF;
          border: none;
          border-radius: var(--radius-lg);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          font-weight: 600;
          font-family: var(--font-family-brand);
          font-size: 14px;
          cursor: pointer;
          transition: all var(--transition-fast);
          flex-shrink: 0;
        }

        .chat-send-btn:disabled {
          background-color: #E8E5DF;
          color: #8C94A0;
          cursor: not-allowed;
        }

        /* Responsive Mobile Styles */
        @media (max-width: 768px) {
          .chat-page-container {
            height: calc(100dvh - var(--header-height));
            border-radius: 0;
            border-left: none;
            border-right: none;
            box-shadow: none;
            margin: 0;
            max-width: 100%;
          }

          .chat-header {
            padding: 10px 14px;
          }

          .chat-messages-container {
            padding: 14px 12px;
          }

          .chat-bubble {
            max-width: 85%;
            padding: 10px 14px;
            font-size: 13.5px;
          }

          .chat-composer {
            padding: 10px 12px;
            padding-bottom: calc(10px + env(safe-area-inset-bottom, 0px));
            gap: 8px;
          }

          .chat-send-btn {
            padding: 0 12px;
          }

          .chat-send-btn .send-text {
            display: none;
          }
        }
      `}</style>
    </div>
  );
};

export default ChatPage;
